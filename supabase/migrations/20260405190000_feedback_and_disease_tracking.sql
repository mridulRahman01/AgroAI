-- AgroGuard AI — Feedback & Disease Location Tracking
-- Migration: 20260405190000_feedback_and_disease_tracking.sql

-- ============================================================
-- 1. TABLES
-- ============================================================

-- User feedback on crop analysis results
CREATE TABLE IF NOT EXISTS public.analysis_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  analysis_record_id UUID REFERENCES public.crop_analysis_records(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- 2. INDEXES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_analysis_feedback_user_id ON public.analysis_feedback(user_id);
CREATE INDEX IF NOT EXISTS idx_analysis_feedback_record_id ON public.analysis_feedback(analysis_record_id);
CREATE INDEX IF NOT EXISTS idx_crop_analysis_disease_region ON public.crop_analysis_records(disease_name, region);

-- ============================================================
-- 3. ENABLE RLS
-- ============================================================
ALTER TABLE public.analysis_feedback ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- 4. RLS POLICIES
-- ============================================================

-- Users can manage their own feedback
DROP POLICY IF EXISTS "users_manage_own_feedback" ON public.analysis_feedback;
CREATE POLICY "users_manage_own_feedback"
ON public.analysis_feedback
FOR ALL
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- Admins can read all feedback
DROP POLICY IF EXISTS "admin_read_all_feedback" ON public.analysis_feedback;
CREATE POLICY "admin_read_all_feedback"
ON public.analysis_feedback
FOR SELECT
TO authenticated
USING (public.is_admin_user());

-- ============================================================
-- 5. MOCK DATA
-- ============================================================
DO $$
DECLARE
  existing_user_id UUID;
  existing_record_id UUID;
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'user_profiles'
  ) THEN
    SELECT id INTO existing_user_id FROM public.user_profiles LIMIT 1;

    IF existing_user_id IS NOT NULL THEN
      SELECT id INTO existing_record_id FROM public.crop_analysis_records WHERE user_id = existing_user_id LIMIT 1;

      IF existing_record_id IS NOT NULL THEN
        INSERT INTO public.analysis_feedback (id, analysis_record_id, user_id, rating, comment, created_at)
        VALUES
          (gen_random_uuid(), existing_record_id, existing_user_id, 5, 'খুব ভালো বিশ্লেষণ, সঠিক রোগ শনাক্ত হয়েছে।', NOW() - INTERVAL '3 days'),
          (gen_random_uuid(), existing_record_id, existing_user_id, 4, 'ভালো পরামর্শ পেয়েছি।', NOW() - INTERVAL '2 days')
        ON CONFLICT (id) DO NOTHING;
      END IF;
    END IF;
  END IF;
EXCEPTION
  WHEN OTHERS THEN
    RAISE NOTICE 'Mock data insertion failed: %', SQLERRM;
END $$;
