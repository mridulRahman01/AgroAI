-- AgroGuard AI — Regional Disease Stats & Search Tracking
-- Migration: 20260406131550_regional_disease_stats.sql

-- ============================================================
-- 1. ADD REGIONAL COLUMNS TO crop_analysis_records IF MISSING
-- ============================================================
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'crop_analysis_records' AND column_name = 'district'
  ) THEN
    ALTER TABLE public.crop_analysis_records ADD COLUMN district TEXT DEFAULT '';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'crop_analysis_records' AND column_name = 'zilla'
  ) THEN
    ALTER TABLE public.crop_analysis_records ADD COLUMN zilla TEXT DEFAULT '';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'crop_analysis_records' AND column_name = 'upazila'
  ) THEN
    ALTER TABLE public.crop_analysis_records ADD COLUMN upazila TEXT DEFAULT '';
  END IF;
END $$;

-- ============================================================
-- 2. DISEASE SEARCH TRACKING TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS public.disease_search_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
  disease_name TEXT NOT NULL,
  disease_name_bn TEXT DEFAULT '',
  crop_type TEXT DEFAULT '',
  district TEXT DEFAULT '',
  zilla TEXT DEFAULT '',
  searched_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- 3. INDEXES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_crop_analysis_district ON public.crop_analysis_records(district);
CREATE INDEX IF NOT EXISTS idx_crop_analysis_zilla ON public.crop_analysis_records(zilla);
CREATE INDEX IF NOT EXISTS idx_disease_search_logs_disease ON public.disease_search_logs(disease_name);
CREATE INDEX IF NOT EXISTS idx_disease_search_logs_district ON public.disease_search_logs(district);

-- ============================================================
-- 4. ENABLE RLS
-- ============================================================
ALTER TABLE public.disease_search_logs ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- 5. RLS POLICIES
-- ============================================================
DROP POLICY IF EXISTS "users_insert_search_logs" ON public.disease_search_logs;
CREATE POLICY "users_insert_search_logs"
ON public.disease_search_logs
FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "admin_read_search_logs" ON public.disease_search_logs;
CREATE POLICY "admin_read_search_logs"
ON public.disease_search_logs
FOR SELECT
TO authenticated
USING (public.is_admin_user());

-- ============================================================
-- 6. MOCK REGIONAL DATA
-- ============================================================
DO $$
DECLARE
  districts TEXT[] := ARRAY['Dhaka', 'Chittagong', 'Rajshahi', 'Khulna', 'Sylhet', 'Barisal', 'Rangpur', 'Mymensingh'];
  zillas TEXT[] := ARRAY['Dhaka', 'Gazipur', 'Chittagong', 'Cox''s Bazar', 'Rajshahi', 'Natore', 'Khulna', 'Jessore', 'Sylhet', 'Habiganj', 'Barisal', 'Patuakhali', 'Rangpur', 'Dinajpur', 'Mymensingh', 'Jamalpur'];
  diseases TEXT[] := ARRAY['Rice Blast', 'Late Blight', 'Leaf Curl', 'Wheat Rust', 'Anthracnose', 'Brown Spot'];
  diseases_bn TEXT[] := ARRAY['ব্লাস্ট রোগ', 'লেট ব্লাইট', 'পাতা কোঁকড়ানো', 'গমের মরিচা', 'অ্যান্থ্রাকনোজ', 'বাদামী দাগ'];
  crops TEXT[] := ARRAY['rice', 'potato', 'tomato', 'wheat', 'onion'];
  i INTEGER;
BEGIN
  -- Insert mock search logs
  FOR i IN 1..30 LOOP
    INSERT INTO public.disease_search_logs (
      id, disease_name, disease_name_bn, crop_type, district, zilla, searched_at
    ) VALUES (
      gen_random_uuid(),
      diseases[1 + (i % array_length(diseases, 1))],
      diseases_bn[1 + (i % array_length(diseases_bn, 1))],
      crops[1 + (i % array_length(crops, 1))],
      districts[1 + (i % array_length(districts, 1))],
      zillas[1 + (i % array_length(zillas, 1))],
      NOW() - (i * INTERVAL '1 day')
    ) ON CONFLICT (id) DO NOTHING;
  END LOOP;
EXCEPTION
  WHEN OTHERS THEN
    RAISE NOTICE 'Mock data insertion failed: %', SQLERRM;
END $$;
