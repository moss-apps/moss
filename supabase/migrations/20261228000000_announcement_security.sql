-- Harden announcement attachment storage.
-- Apply in the Supabase SQL editor (or via `supabase db push`) before deploying
-- the matching website code. The bucket is private: the public site reads
-- attachments through /api/attachments, which verifies that an object path
-- belongs to a published announcement (or an authenticated admin preview)
-- before redirecting to a short-lived signed URL.

insert into storage.buckets (id, name, public, file_size_limit)
values ('announcements', 'announcements', false, 26214400)
on conflict (id) do update
set public = false,
    file_size_limit = 26214400;

-- Ensure row-level security is enabled on storage objects. Do not add a public
-- SELECT policy for this bucket; service_role in the API is used for signing.
-- Review and remove any pre-existing permissive policies for this bucket in the
-- Supabase dashboard if they exist.
alter table storage.objects enable row level security;

-- Supabase's default privileges can leave TRUNCATE/REFERENCES/TRIGGER on public
-- tables for anon/authenticated. Remove those (TRUNCATE is not covered by RLS)
-- and ensure the audit table has no anon/authenticated access at all.
revoke truncate, references, trigger on public.announcements from anon, authenticated;
revoke all on public.admin_audit from anon, authenticated;
revoke all on public.admin_audit from public;
