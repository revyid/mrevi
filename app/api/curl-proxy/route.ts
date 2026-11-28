import dns from 'node:dns';
import net from 'node:net';
import { NextRequest, NextResponse } from 'next/server';
import { parseCurlCommand, type CurlOptions } from '@/lib/curl-parser';
import { getSession } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const DEFAULT_TIMEOUT_MS = 10_000;
const MAX_TIMEOUT_MS = 30_000;
const MAX_RESPONSE_BYTES = 2 * 1024 * 1024; // 2 MB

function isPrivateOrBlockedIPv4(ip: string): boolean {
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b] = parts;
  if (a === 0) return true; // 0.0.0.0/8
  if (a === 10) return true; // 10.0.0.0/8
  if (a === 127) return true; // 127.0.0.0/8 loopback
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local & cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
  if (a === 192 && b === 168) return true; // 192.168.0.0/16
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
  if (a >= 224) return true; // multicast / reserved
  return false;
}

function isPrivateOrBlockedIP(rawIp: string): boolean {
  const ip = rawIp.toLowerCase().replace(/^\[|\]$/g, '');
  const version = net.isIP(ip);
  if (version === 4) {
    return isPrivateOrBlockedIPv4(ip);
  }
  if (version === 6) {
    if (ip === '::1' || ip === '::' || ip === '0:0:0:0:0:0:0:1' || ip === '0:0:0:0:0:0:0:0') {
      return true;
    }
    // IPv4-mapped IPv6 (e.g., ::ffff:127.0.0.1 or ::ffff:7f00:1)
    if (ip.startsWith('::ffff:')) {
      const mapped = ip.slice('::ffff:'.length);
      if (net.isIP(mapped) === 4) return isPrivateOrBlockedIPv4(mapped);
      const hexParts = mapped.split(':');
      if (hexParts.length === 2) {
        const hi = parseInt(hexParts[0], 16);
        const lo = parseInt(hexParts[1], 16);
        if (!Number.isNaN(hi) && !Number.isNaN(lo)) {
          const ipv4 = `${(hi >> 8) & 255}.${hi & 255}.${(lo >> 8) & 255}.${lo & 255}`;
          return isPrivateOrBlockedIPv4(ipv4);
        }
      }
      return true;
    }
    // Unique local fc00::/7 (fc00..fdff) and link-local fe80::/10 (fe80..febf)
    const firstHextet = parseInt(ip.split(':')[0] || '0', 16);
    if (!Number.isNaN(firstHextet)) {
      if ((firstHextet & 0xfe00) === 0xfc00) return true; // fc00::/7
      if ((firstHextet & 0xffc0) === 0xfe80) return true; // fe80::/10
      if ((firstHextet & 0xff00) === 0xff00) return true; // multicast ff00::/8
    }
    return false;
  }
  return true;
}

async function assertSafeTargetHost(hostname: string): Promise<void> {
  const normalized = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (!normalized || normalized === 'localhost' || normalized.endsWith('.localhost') || normalized.endsWith('.local')) {
    throw new Error('Blocked target host');
  }

  if (net.isIP(normalized)) {
    if (isPrivateOrBlockedIP(normalized)) {
      throw new Error('Blocked private or internal IP address');
    }
    return;
  }

  const records = await dns.promises.lookup(normalized, { all: true });
  if (!records || records.length === 0) {
    throw new Error('Unable to resolve target host');
  }
  for (const record of records) {
    if (isPrivateOrBlockedIP(record.address)) {
      throw new Error('Target host resolves to a blocked private or internal IP address');
    }
  }
}

async function readResponseWithLimit(res: Response, maxBytes: number): Promise<Buffer> {
  const contentLength = res.headers.get('content-length');
  if (contentLength && Number(contentLength) > maxBytes) {
    throw new Error(`Response exceeds maximum allowed size of ${maxBytes} bytes`);
  }

  if (!res.body) {
    return Buffer.alloc(0);
  }

  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        throw new Error(`Response exceeds maximum allowed size of ${maxBytes} bytes`);
      }
      chunks.push(value);
    }
  }

  return Buffer.concat(chunks);
}

function toCurl(opts: CurlOptions): string {
  const p = ['curl'];
  const m = opts.method?.toUpperCase() || 'GET';
  if (m !== 'GET') p.push(`-X ${m}`);
  if (opts.verbose) p.push('-v');
  if (opts.insecure) p.push('-k');
  if (opts.includeHeaders) p.push('-i');
  Object.entries(opts.headers).forEach(([k, v]) => p.push(`-H "${k}: ${v}"`));
  if (opts.userAgent !== 'curl/7.81.0') p.push(`-A "${opts.userAgent}"`);
  if (opts.user) p.push(`-u "${opts.user}"`);
  if (opts.cookie) p.push(`-b "${opts.cookie}"`);
  if (opts.cookieJar) p.push(`-c "${opts.cookieJar}"`);
  if (opts.referer) p.push(`-e "${opts.referer}"`);
  if (opts.body) {
    if (typeof opts.body === 'string') p.push(`-d '${opts.body}'`);
    else if (Array.isArray(opts.body)) opts.body.forEach(([k, v]) => p.push(`-F "${k}=${v}"`));
  }
  p.push(`"${opts.url}"`);
  return p.join(' ');
}

export async function POST(req: NextRequest) {
  const start = performance.now();

  try {
    const admin = await getSession();
    if (!admin || admin.role !== 'admin') {
      return NextResponse.json({ error: 'Admin session required' }, { status: 401 });
    }

    const body = await req.json();
    const options: CurlOptions = body.url ? body : parseCurlCommand(body.curlCommand || '');

    const { method = 'GET', url, headers = {}, body: reqBody, timeout, userAgent = 'curl/7.81.0', referer, cookie, user, isGetWithData, queryParams } = options as any;

    let requestUrl: URL;
    try { requestUrl = new URL(url); } catch {
      return NextResponse.json({ error: `Invalid URL: ${url}` }, { status: 400 });
    }

    // Only allow http/https protocols
    if (requestUrl.protocol !== 'http:' && requestUrl.protocol !== 'https:') {
      return NextResponse.json({ error: 'Only http:// and https:// protocols are allowed' }, { status: 400 });
    }

    // Resolve DNS and block private/loopback/link-local/metadata IPs
    try {
      await assertSafeTargetHost(requestUrl.hostname);
    } catch (hostErr: any) {
      return NextResponse.json({ error: hostErr.message || 'Blocked target host' }, { status: 403 });
    }

    // Append query params
    if (queryParams) Object.entries(queryParams as Record<string, string>).forEach(([k, v]) => requestUrl.searchParams.append(k, v));

    // Handle -G / --get with data
    let finalBody: any = reqBody;
    if (isGetWithData && finalBody) {
      if (typeof finalBody === 'string') {
        finalBody.split('&').forEach((p: string) => {
          const [k, v] = p.split('=');
          if (k) requestUrl.searchParams.append(k, v ? decodeURIComponent(v) : '');
        });
      }
      finalBody = undefined;
    }

    // Build headers
    const rh = new Headers(headers);
    rh.set('User-Agent', userAgent);
    if (referer) rh.set('Referer', referer);
    if (cookie) rh.set('Cookie', cookie);
    if (user) rh.set('Authorization', `Basic ${Buffer.from(user).toString('base64')}`);

    // Auto Content-Type
    if (finalBody && typeof finalBody === 'string') {
      try {
        JSON.parse(finalBody);
        if (!rh.has('Content-Type')) rh.set('Content-Type', 'application/json');
      } catch {
        if (!rh.has('Content-Type')) rh.set('Content-Type', 'application/x-www-form-urlencoded');
      }
    }

    // Handle multipart form data
    if (Array.isArray(finalBody)) {
      const fd = new FormData();
      finalBody.forEach(([k, v]: [string, string]) => {
        if (!v.startsWith('@')) fd.append(k, v);
      });
      finalBody = fd;
      rh.delete('Content-Type');
    }

    const parsedTimeout = Number(timeout);
    const effectiveTimeout = Number.isFinite(parsedTimeout) && parsedTimeout > 0
      ? Math.min(parsedTimeout, MAX_TIMEOUT_MS)
      : DEFAULT_TIMEOUT_MS;

    const res = await fetch(requestUrl.toString(), {
      method: method.toUpperCase(),
      headers: rh,
      body: !['GET', 'HEAD'].includes(method.toUpperCase()) ? finalBody : undefined,
      signal: AbortSignal.timeout(effectiveTimeout),
      redirect: 'manual',
    });

    const duration = Math.round(performance.now() - start);
    const responseHeaders = Object.fromEntries(res.headers.entries());
    const ct = res.headers.get('content-type');

    const rawBuf = await readResponseWithLimit(res, MAX_RESPONSE_BYTES);
    let responseBody: any;
    if (ct?.includes('application/json')) {
      try {
        responseBody = JSON.parse(rawBuf.toString('utf8'));
      } catch {
        responseBody = rawBuf.toString('utf8');
      }
    } else if (ct?.includes('text/') || ct?.includes('xml') || ct?.includes('html')) {
      responseBody = rawBuf.toString('utf8');
    } else {
      responseBody = rawBuf.toString('base64');
    }

    return NextResponse.json({
      status: res.status,
      statusText: res.statusText,
      headers: responseHeaders,
      body: responseBody,
      url: res.url,
      ok: res.ok,
      duration,
      curlCommand: toCurl(options as CurlOptions),
    });

  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ error: 'POST { url, method, headers, body } or { curlCommand: "curl ..." }' }, { status: 405 });
}
