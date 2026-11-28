# DESIGN.md — M. Revi Ramadhan Portfolio (Hello UI Kit)

> **Sumber kebenaran lengkap:** lihat `HELLO_DESIGN_SYSTEM.md` serta referensi visual kanonik di `docs/design/Hello UI Kit.html` dan `docs/design/Hello Preloader.html`.

## Prinsip Inti

1. **Monokrom hangat**: permukaan `#f3f1ec` (light) dan `#0c0c0d` (dark) dengan tinta kontras penuh. Warna status (`--ok`, `--destructive`, `--info`) hanya muncul sebagai titik kecil atau pesan validasi. Oranye brand `#f46c38` (`--accent-brand`) hanya dipakai pada pill role berputar (`.pill-wrapper`) dan `.skip-link`.
2. **Tipografi**:
   - **Instrument Serif** (`--font-instrument-serif`, weight `400` normal & italic) — khusus display heading (≥26px), `letter-spacing: -.02em`, kalimat biasa (tanpa `uppercase` dan tanpa `font-bold`/`font-semibold`). Gunakan `<em>` untuk baris atau aksen pudar (`opacity: .5`).
   - **Inter Tight** (`--font-inter-tight`, weights `300`, `400`, `500`) — seluruh teks UI, body, navigasi, form, dan heading kecil (<26px).
3. **Bentuk & Permukaan**:
   - Kontrol interaktif berbentuk pill (`rounded-full`, border `1px`), tanpa shadow.
   - Kartu menggunakan `rounded-2xl` (`18px`) dengan `border border-border` dan tanpa gradient/glow.
   - Dialog dan Sheet menggunakan `bg-background` solid (`border-input`, radius `22px` untuk Dialog) tanpa `backdrop-filter`.
4. **Bahasa Motion**:
   - Kurva masuk: `--hello-out: cubic-bezier(.16, 1, .3, 1)`.
   - Kurva keluar: `--hello-out2: cubic-bezier(.25, 1, .5, 1)`.
   - Tanpa `ease-in`, `ease-in-out`, `transition-all`, `animate-bounce`, atau `animate-pulse`.
   - Seluruh animasi menghormati `prefers-reduced-motion`.
5. **Tema Terang & Gelap**:
   - Default mengikuti preferensi sistem (`prefers-color-scheme`), dapat diganti manual via `ThemeToggle` (`localStorage['hello-theme']`).
   - Skrip inline di `<head>` pada `app/[locale]/layout.tsx` menerapkan tema dan status preloader (`data-hello-seen`) sebelum first paint agar bebas flash.

## Sinkronisasi Token

Blok `HELLO:BEGIN … HELLO:END` di `app/globals.css` adalah blok kanonik lintas repo (`mrevi`, `store`, `admin`, `api`). Jangan mengubahnya secara terpisah; jalankan `scripts/check-hello-sync.sh` untuk memverifikasi kesesuaian hash terhadap `docs/design/hello.css.sha256`.