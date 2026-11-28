-- ============================================================
-- 009 — Drop open authenticated SELECT policy on public.sessions
-- Jalankan di Supabase SQL Editor.
--
-- ID: Menghapus policy "authenticated_read_sessions" yang memakai
-- USING (true) pada tabel public.sessions. Sebelumnya, setiap user
-- yang login (role authenticated) bisa membaca seluruh baris tabel
-- sessions milik user lain, termasuk kolom token sesi.
-- Dengan menghapus policy ini, hanya service_role (server-side)
-- yang dapat mengakses tabel public.sessions.
--
-- EN: Drops the overly permissive "authenticated_read_sessions"
-- USING (true) SELECT policy on public.sessions so authenticated
-- users cannot read other users' session tokens. Only service_role
-- retains access via server-side queries.
--
-- Aman di-re-run (idempotent).
-- ============================================================

DROP POLICY IF EXISTS "authenticated_read_sessions" ON public.sessions;
DROP POLICY IF EXISTS "anon_read_sessions" ON public.sessions;

-- Pastikan RLS tetap aktif pada tabel public.sessions
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;

-- (Opsional) Verifikasi: seharusnya hanya policy service_role yang tersisa
-- SELECT policyname, roles, cmd, qual FROM pg_policies WHERE tablename = 'sessions';
