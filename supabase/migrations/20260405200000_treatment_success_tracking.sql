-- AgroGuard AI — Treatment Success Tracking
-- Migration: 20260405200000_treatment_success_tracking.sql

-- ============================================================
-- 1. TABLES
-- ============================================================

-- Track treatment outcomes reported by farmers
CREATE TABLE IF NOT EXISTS public.treatment_outcomes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  analysis_record_id UUID REFERENCES public.crop_analysis_records(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  disease_name TEXT NOT NULL DEFAULT '',
  disease_name_bn TEXT NOT NULL DEFAULT '',
  crop_type TEXT NOT NULL DEFAULT '',
  region TEXT DEFAULT '',
  treatment_type TEXT NOT NULL CHECK (treatment_type IN ('chemical', 'organic', 'pesticide')),
  treatment_description TEXT DEFAULT '',
  was_successful BOOLEAN NOT NULL DEFAULT false,
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- 2. INDEXES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_treatment_outcomes_disease ON public.treatment_outcomes(disease_name);
CREATE INDEX IF NOT EXISTS idx_treatment_outcomes_region ON public.treatment_outcomes(region);
CREATE INDEX IF NOT EXISTS idx_treatment_outcomes_user ON public.treatment_outcomes(user_id);
CREATE INDEX IF NOT EXISTS idx_treatment_outcomes_crop ON public.treatment_outcomes(crop_type);

-- ============================================================
-- 3. ENABLE RLS
-- ============================================================
ALTER TABLE public.treatment_outcomes ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- 4. RLS POLICIES
-- ============================================================

DROP POLICY IF EXISTS "users_manage_own_treatment_outcomes" ON public.treatment_outcomes;
CREATE POLICY "users_manage_own_treatment_outcomes"
ON public.treatment_outcomes
FOR ALL
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "admin_read_all_treatment_outcomes" ON public.treatment_outcomes;
CREATE POLICY "admin_read_all_treatment_outcomes"
ON public.treatment_outcomes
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

      INSERT INTO public.treatment_outcomes
        (id, analysis_record_id, user_id, disease_name, disease_name_bn, crop_type, region, treatment_type, treatment_description, was_successful, notes, created_at)
      VALUES
        (gen_random_uuid(), existing_record_id, existing_user_id, 'Blast', 'ব্লাস্ট', 'rice', 'রূপগঞ্জ', 'chemical', 'Tricyclazole 75% WP', true, 'ভালো ফল পেয়েছি', NOW() - INTERVAL '10 days'),
        (gen_random_uuid(), existing_record_id, existing_user_id, 'Blast', 'ব্লাস্ট', 'rice', 'রূপগঞ্জ', 'organic', 'নিম পাতার নির্যাস', false, 'কার্যকর হয়নি', NOW() - INTERVAL '8 days'),
        (gen_random_uuid(), existing_record_id, existing_user_id, 'Late Blight', 'লেট ব্লাইট', 'potato', 'ঝিনাইদহ', 'chemical', 'Mancozeb 75% WP', true, 'রোগ নিয়ন্ত্রণে এসেছে', NOW() - INTERVAL '7 days'),
        (gen_random_uuid(), existing_record_id, existing_user_id, 'Late Blight', 'লেট ব্লাইট', 'potato', 'ঝিনাইদহ', 'chemical', 'Metalaxyl + Mancozeb', true, 'খুব ভালো কাজ করেছে', NOW() - INTERVAL '5 days'),
        (gen_random_uuid(), existing_record_id, existing_user_id, 'Leaf Spot', 'পাতার দাগ', 'tomato', 'গাজীপুর', 'organic', 'বোর্দো মিশ্রণ', true, 'কার্যকর', NOW() - INTERVAL '4 days')
      ON CONFLICT (id) DO NOTHING;
    END IF;
  END IF;
EXCEPTION
  WHEN OTHERS THEN
    RAISE NOTICE 'Mock data insertion failed: %', SQLERRM;
END $$;
