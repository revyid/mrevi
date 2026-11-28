# Ringkasan Perubahan Audit Keamanan, Performa, SEO, i18n, Aksesibilitas & Pembersihan (`mrevi-main`)

Dokumen ini merangkum seluruh perbaikan audit yang telah diterapkan pada repositori `mrevi-main` (termasuk catatan integrasi dengan pembaruan UI/komponen sebelumnya yang tetap dipertahankan).

---

## 1. Perbaikan Keamanan Kritis & Tinggi

### Middleware Multi-Locale & Fail-Closed (`proxy.ts`)
- Mengubah pencocokan prefix locale dari regex statis `en|id` menjadi pola dinamis berbasis `routing.locales` (`en|id|fr|es|de`), sehingga bypass middleware via locale lain (`/fr/sandbox`, `/es/admin`, `/de/...`) tertutup sepenuhnya.
- Memperluas proteksi rute privat dari `basePath === "/sandbox"` menjadi `basePath.startsWith("/sandbox") || basePath.startsWith("/admin")` dengan mekanisme **fail-closed**: jika `fetchPageSettings()` gagal atau tidak merespons, akses non-admin ke `/admin` dan `/sandbox` tetap ditolak (`not-found`).
- Mengunci verifikasi JWT pada `jwtVerify(..., { algorithms: ["HS256"] })` untuk mencegah serangan *algorithm confusion*.

### Penutupan Stored XSS & DOM Clobbering (`lib/markdown.ts`)
- Menjalankan sanitasi akhir `sanitizeHtml(rendered, BIO_SANITIZE_OPTIONS)` **setelah** seluruh transformasi markdown (`inline()`) dan resolusi URL relatif (`resolveBase()`) selesai.
- Menghapus atribut `id` dan `class` dari wildcard `allowedAttributes["*"]` (hanya menyisakan `["align"]`) untuk mencegah *DOM clobbering*.
- Menambahkan `"target"` pada `allowedAttributes.a` sambil tetap memaksa `rel="noopener noreferrer"`.
- Menghapus fungsi mati `escapeHtml`.

### Validasi Input, Autentikasi & Manajemen Sesi
- **`lib/auth.ts`**:
  - Mengunci `jwtVerify(..., { algorithms: ["HS256"] })`.
  - Mengubah `getSession()` menjadi **fail-closed** (`return null`) apabila query tabel `sessions` gagal atau melempar error (tidak lagi fallback ke JWT saja).
  - Menghapus konstanta mati `SESSION_DURATION_MS`.
- **`app/actions/auth.ts`**:
  - Di `updateProfile()`: memvalidasi `website`, `avatarUrl`, dan `githubReadmeUrl` agar hanya menerima protokol `http:` atau `https:` (menolak `javascript:`, `data:`, dll.), serta membatasi panjang `name` (maks. 100 karakter) dan `bio` (maks. 2000 karakter).
  - Di `changePassword()`: memvalidasi panjang password baru antara 8–72 karakter dan otomatis mencabut (*delete*) seluruh sesi lain milik user di tabel `sessions` setelah password berhasil diganti.
- **`app/[locale]/(auth)/login/page.tsx` & `app/[locale]/(auth)/register/page.tsx`**:
  - Mengganti pembentukan `redirect_uri` dari header `x-forwarded-host` yang tidak tepercaya menjadi `process.env.NEXT_PUBLIC_BASE_URL || "https://www.revy.my.id"`, serta memvalidasi `locale` terhadap `routing.locales`.

### Migrasi SQL Baru — Penutupan Policy RLS Terbuka
- **`database/migrations/009_drop_open_sessions_rls.sql`** *(baru)*:
  - Menghapus policy `authenticated_read_sessions` (`USING (true)`) dan `anon_read_sessions` pada `public.sessions`, serta memastikan `ENABLE ROW LEVEL SECURITY` aktif agar tidak ada user login yang dapat membaca token sesi milik user lain.

### Hardening API Routes & Header Keamanan
- **`app/api/sessions/route.ts`**: Menghapus (`strip`) field `token` dari respons JSON `GET /api/sessions` (hanya mengembalikan metadata sesi dan boolean `is_current`).
- **`app/api/curl-proxy/route.ts`**:
  - Membatasi protokol hanya `http:` dan `https:`.
  - Melakukan resolusi DNS (`dns.promises.lookup(..., { all: true })`) dan memblokir seluruh IP privat, loopback, link-local, metadata cloud, serta IPv4-mapped IPv6 (`127.0.0.0/8`, `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `169.254.0.0/16`, `0.0.0.0/8`, `100.64.0.0/10`, `::1`, `::`, `fc00::/7`, `fe80::/10`, `ff00::/8`).
  - Memaksa `redirect: "manual"` agar tidak mengikuti redirect ke target internal.
  - Menetapkan timeout default 10 detik (maks. 30 detik) dan batas ukuran respons maksimal 2 MB dengan pembacaan stream bertahap.
- **`app/api/assets/route.ts`**: Memvalidasi parameter `folder` dengan regex ketat (`/^[a-zA-Z0-9][a-zA-Z0-9_/-]{0,63}$/`, menolak `..`) serta membatasi `max_results` antara 1–100.
- **`app/api/debug/route.ts`**: Memblokir endpoint di lingkungan production (`NODE_ENV === "production"`) dengan respons `404 Not Found`.
- **`app/api/nav-seed/route.ts`**: Membungkus handler dalam `try/catch`, menyamarkan pesan error internal DB, dan menambahkan `revalidatePath("/", "layout")`.
- **`next.config.ts`**:
  - Mengubah `X-Frame-Options` dari `SAMEORIGIN` menjadi `DENY`.
  - Menghapus header usang `X-XSS-Protection`.
  - Memperluas cakupan CSP sandbox dari `/en/sandbox` menjadi `/:locale/sandbox`.
- **`app/actions/content.ts`**: Menambahkan `Set` allowlist kolom untuk `updateProject`, `updateExperience`, `updateTool`, dan `updateBlogPost` guna mencegah penimpaan kolom arbitrer.

---

## 2. Perbaikan Performa, SEO, i18n & Aksesibilitas

- **`lib/translations.ts`**: Mengganti pencarian O(n²) `rows.find()` di `getTranslations()` menjadi `Map` lookup O(1), dan menambahkan `AbortSignal.timeout(8000)` pada `fetch()` ke MyMemory API.
- **`app/robots.ts`**: Memperluas daftar `disallow` secara dinamis untuk `admin`, `profile`, `login`, `register`, dan `sandbox` pada seluruh 5 locale (`en`, `id`, `fr`, `es`, `de`).
- **`app/sitemap.ts`**: Menyertakan seluruh URL di 5 locale lengkap dengan `alternates.languages` (`en`, `id`, `fr`, `es`, `de`, dan `x-default`) untuk halaman statis maupun artikel blog.
- **`app/[locale]/layout.tsx`**: Menghapus `alternates.canonical: "https://www.revy.my.id"` yang sebelumnya menimpa canonical seluruh sub-halaman, serta menyelaraskan `openGraph.locale`.
- **`app/[locale]/page.tsx` & `components/consent-banner.tsx`**: Memasang komponen `<ConsentReopen />` pada navigasi footer legal di `app/[locale]/page.tsx` (sambil mempertahankan pembaruan UI sebelumnya) dan menghapus atribut `autoFocus` dari tombol Accept di `ConsentBanner`.
- **`app/[locale]/blog/[slug]/page.tsx`**: Menghapus elemen interaktif bersarang `<Link><Button>` dan menggantinya dengan `<Link className={buttonVariants(...)}>`.
- **`components/auth/AuthProvider.tsx`**: Memperluas deteksi locale saat redirect logout untuk seluruh 5 locale (`en|id|fr|es|de`) dengan fallback `"en"`.
- **`components/dotmatrix-loader.css` & `public/dotmatrix-loader.css`**: Menghapus deklarasi `will-change` permanen yang berlebihan dan mengecualikan indikator loader dari penghentian total animasi di `@media (prefers-reduced-motion: reduce)` (diperlambat menjadi `2.5s` agar status loading tetap terlihat).

---

## 3. Pembersihan Dead Code & Bloat

- **Pemindahan & Penghapusan Dead Code**:
  - Memindahkan `components/admin/ImageUpload.tsx` → `components/ImageUpload.tsx` dan memperbarui import di `components/ProfileForm.tsx`.
  - Menghapus seluruh folder dead code `components/admin/` beserta `app/actions/admin.ts` dan `app/actions/translations.ts`.
- **Dependensi (`package.json`)**:
  - Menghapus `shadcn-ui` dari `dependencies`.
  - Memindahkan `shadcn` dari `dependencies` ke `devDependencies` (tetap tersedia untuk `@import "shadcn/tailwind.css"`).
- **Bloat & `.gitignore`**:
  - Menghapus folder bloat `.agents/`, `graphify-out/`, `testscreens/`.
  - Menghapus 5 berkas SVG bawaan template Next.js di `public/` (`file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg`).
  - Menambahkan `.agents/`, `graphify-out/`, dan `testscreens/` ke `.gitignore`.

---

## 4. Ringkasan Berkas yang Diubah, Ditambah, dan Dihapus

| Status | Path Berkas |
| :--- | :--- |
| **Baru** | `database/migrations/009_drop_open_sessions_rls.sql` |
| **Baru** | `AUDIT_CHANGES.md` |
| **Dipindahkan** | `components/admin/ImageUpload.tsx` → `components/ImageUpload.tsx` |
| **Diubah** | `proxy.ts`, `lib/markdown.ts`, `lib/auth.ts`, `lib/translations.ts` |
| **Diubah** | `app/actions/auth.ts`, `app/actions/content.ts` |
| **Diubah** | `app/[locale]/(auth)/login/page.tsx`, `app/[locale]/(auth)/register/page.tsx` |
| **Diubah** | `app/api/sessions/route.ts`, `app/api/curl-proxy/route.ts`, `app/api/assets/route.ts`, `app/api/debug/route.ts`, `app/api/nav-seed/route.ts` |
| **Diubah** | `next.config.ts`, `app/sitemap.ts`, `app/robots.ts`, `app/[locale]/layout.tsx`, `app/[locale]/page.tsx`, `app/[locale]/blog/[slug]/page.tsx` |
| **Diubah** | `components/consent-banner.tsx`, `components/auth/AuthProvider.tsx`, `components/ProfileForm.tsx`, `components/dotmatrix-loader.css`, `public/dotmatrix-loader.css` |
| **Diubah** | `package.json`, `.gitignore` |
| **Dihapus** | `components/admin/` (seluruh sisa isi folder), `app/actions/admin.ts`, `app/actions/translations.ts` |
| **Dihapus** | `.agents/`, `graphify-out/`, `testscreens/` |
| **Dihapus** | `public/file.svg`, `public/globe.svg`, `public/next.svg`, `public/vercel.svg`, `public/window.svg` |

> **Catatan**: Berkas yang baru saja diperbarui sebelumnya (`app/globals.css`, `components/ThemeProvider.tsx`, `components/ui/button.tsx`, `components/AppShell.tsx`, `components/profile-card.tsx`, `components/contact-form.tsx`, `components/navigation.tsx`, dan struktur utama `app/[locale]/page.tsx`) tetap dipertahankan utuh.

---

## 5. Checklist Dashboard & Deployment Pasca-Audit

- [ ] **Supabase SQL Editor**: Jalankan `database/migrations/009_drop_open_sessions_rls.sql`, lalu verifikasi dengan `SELECT policyname, roles, cmd, qual FROM pg_policies WHERE tablename = 'sessions';` bahwa tidak ada lagi policy `authenticated_read_sessions` atau `anon_read_sessions`.
- [ ] **Vercel / Environment Variables**: Pastikan `NEXT_PUBLIC_BASE_URL` disetel ke `https://www.revy.my.id` (atau domain produksi utama) dan `JWT_SECRET` terpasang di seluruh environment produksi.
- [ ] **Verifikasi Dependensi Lokal / CI**: Jalankan `bun install` (atau `npm install`) di mesin online/CI agar `bun.lock` tersinkronisasi setelah penghapusan `shadcn-ui` dan pemindahan `shadcn` ke `devDependencies`, lalu jalankan `bun run build` & `bun run lint`.
- [ ] **Uji Smoke Multi-Locale**: Pastikan `/fr/sandbox`, `/es/admin`, `/de/admin` mengembalikan `404` saat diakses tanpa sesi admin, `/api/debug` mengembalikan `404` di production, dan tombol preferensi cookie (`ConsentReopen`) di footer dapat membuka ulang banner persetujuan.
- [ ] **Google Search Console**: Kirim ulang `/sitemap.xml` setelah deploy agar seluruh entri 5 locale dan tag `hreflang` segera terindeks.
