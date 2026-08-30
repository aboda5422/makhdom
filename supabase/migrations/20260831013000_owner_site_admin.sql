-- Grant site_admin to the Makhdom owner when this auth user exists
-- (dedicated Makhdom project — do not apply on the shared Sanam database).
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'site_admin'::public.app_role
FROM auth.users
WHERE lower(email) = 'aboda5422@gmail.com'
ON CONFLICT (user_id, role) DO NOTHING;
