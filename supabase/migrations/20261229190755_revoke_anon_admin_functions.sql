-- Applied to the live project on 2026-12-29 as migration 20261229190755. Signed-in users keep their own grant.
-- Way back: GRANT EXECUTE ON FUNCTION <the same five> TO PUBLIC;
REVOKE EXECUTE ON FUNCTION public.admin_grant(text), public.admin_list_users(), public.admin_revoke(uuid), public.get_user_details(text), public.list_users() FROM PUBLIC, anon;
