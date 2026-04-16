-- Admin User Management — RLS policy for admin to update user profiles
-- Migration: 20260331120000_admin_user_management.sql

-- ============================================================
-- 1. ADMIN UPDATE POLICY FOR user_profiles
-- ============================================================

-- Allow admin to update any user profile (deactivate/reactivate, role changes)
DROP POLICY IF EXISTS "admin_update_all_profiles" ON public.user_profiles;
CREATE POLICY "admin_update_all_profiles"
ON public.user_profiles
FOR UPDATE
TO authenticated
USING (public.is_admin_user())
WITH CHECK (public.is_admin_user());

-- ============================================================
-- 2. INDEX for last_activity lookup (crop_analysis_records)
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_crop_analysis_user_created ON public.crop_analysis_records(user_id, created_at DESC);
