-- AgroGuard AI — Auth + Crop Analysis Schema
-- Migration: 20260314194357_agroguard_auth_and_analysis.sql

-- ============================================================
-- 1. TYPES
-- ============================================================
DROP TYPE IF EXISTS public.user_role CASCADE;
CREATE TYPE public.user_role AS ENUM ('farmer', 'admin');

DROP TYPE IF EXISTS public.severity_level CASCADE;
CREATE TYPE public.severity_level AS ENUM ('low', 'medium', 'high', 'critical');

-- ============================================================
-- 2. CORE TABLES
-- ============================================================

-- User profiles (intermediary for auth.users)
CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL DEFAULT '',
  avatar_url TEXT DEFAULT '',
  role public.user_role DEFAULT 'farmer'::public.user_role,
  phone TEXT DEFAULT '',
  region TEXT DEFAULT '',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Crop analysis records
CREATE TABLE IF NOT EXISTS public.crop_analysis_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  crop_type TEXT NOT NULL,
  image_url TEXT DEFAULT '',
  disease_name TEXT NOT NULL DEFAULT '',
  disease_name_bn TEXT DEFAULT '',
  severity public.severity_level DEFAULT 'low'::public.severity_level,
  severity_percent INTEGER DEFAULT 0,
  confidence INTEGER DEFAULT 0,
  recommendation TEXT DEFAULT '',
  chemical_treatment TEXT DEFAULT '',
  organic_treatment TEXT DEFAULT '',
  pesticide TEXT DEFAULT '',
  prevention_tips TEXT[] DEFAULT ARRAY[]::TEXT[],
  analysis_id TEXT DEFAULT '',
  status TEXT DEFAULT 'completed',
  region TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- 3. INDEXES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_user_profiles_id ON public.user_profiles(id);
CREATE INDEX IF NOT EXISTS idx_user_profiles_role ON public.user_profiles(role);
CREATE INDEX IF NOT EXISTS idx_crop_analysis_user_id ON public.crop_analysis_records(user_id);
CREATE INDEX IF NOT EXISTS idx_crop_analysis_created_at ON public.crop_analysis_records(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_crop_analysis_crop_type ON public.crop_analysis_records(crop_type);
CREATE INDEX IF NOT EXISTS idx_crop_analysis_severity ON public.crop_analysis_records(severity);

-- ============================================================
-- 4. FUNCTIONS (must be before RLS policies)
-- ============================================================

-- Auto-create user profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO public.user_profiles (id, email, full_name, avatar_url, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', ''),
    COALESCE(NEW.raw_user_meta_data->>'role', 'farmer')::public.user_role
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    full_name = COALESCE(EXCLUDED.full_name, public.user_profiles.full_name),
    avatar_url = COALESCE(EXCLUDED.avatar_url, public.user_profiles.avatar_url),
    updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$;

-- Update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$;

-- Check if user is admin (reads from auth metadata to avoid recursion)
CREATE OR REPLACE FUNCTION public.is_admin_user()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1 FROM auth.users au
    WHERE au.id = auth.uid()
    AND (
      au.raw_user_meta_data->>'role' = 'admin'
      OR au.raw_app_meta_data->>'role' = 'admin'
    )
  );
$$;

-- ============================================================
-- 5. ENABLE RLS
-- ============================================================
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crop_analysis_records ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- 6. RLS POLICIES
-- ============================================================

-- user_profiles: own row access
DROP POLICY IF EXISTS "users_manage_own_profile" ON public.user_profiles;
CREATE POLICY "users_manage_own_profile"
ON public.user_profiles
FOR ALL
TO authenticated
USING (id = auth.uid())
WITH CHECK (id = auth.uid());

-- user_profiles: admin can read all
DROP POLICY IF EXISTS "admin_read_all_profiles" ON public.user_profiles;
CREATE POLICY "admin_read_all_profiles"
ON public.user_profiles
FOR SELECT
TO authenticated
USING (public.is_admin_user());

-- crop_analysis_records: farmers manage own records
DROP POLICY IF EXISTS "users_manage_own_analysis" ON public.crop_analysis_records;
CREATE POLICY "users_manage_own_analysis"
ON public.crop_analysis_records
FOR ALL
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- crop_analysis_records: admin can read all
DROP POLICY IF EXISTS "admin_read_all_analysis" ON public.crop_analysis_records;
CREATE POLICY "admin_read_all_analysis"
ON public.crop_analysis_records
FOR SELECT
TO authenticated
USING (public.is_admin_user());

-- ============================================================
-- 7. TRIGGERS
-- ============================================================
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

DROP TRIGGER IF EXISTS update_user_profiles_updated_at ON public.user_profiles;
CREATE TRIGGER update_user_profiles_updated_at
  BEFORE UPDATE ON public.user_profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================================
-- 8. MOCK DATA
-- ============================================================
DO $$
DECLARE
  admin_uuid UUID := gen_random_uuid();
  farmer_uuid UUID := gen_random_uuid();
BEGIN
  -- Create admin user
  INSERT INTO auth.users (
    id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
    created_at, updated_at, raw_user_meta_data, raw_app_meta_data,
    is_sso_user, is_anonymous, confirmation_token, confirmation_sent_at,
    recovery_token, recovery_sent_at, email_change_token_new, email_change,
    email_change_sent_at, email_change_token_current, email_change_confirm_status,
    reauthentication_token, reauthentication_sent_at, phone, phone_change,
    phone_change_token, phone_change_sent_at
  ) VALUES (
    admin_uuid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
    'admin@agroguard.ai', crypt('admin123', gen_salt('bf', 10)), now(), now(), now(),
    jsonb_build_object('full_name', 'Admin User', 'role', 'admin', 'avatar_url', ''),
    jsonb_build_object('provider', 'email', 'providers', ARRAY['email']::TEXT[], 'role', 'admin'),
    false, false, '', null, '', null, '', '', null, '', 0, '', null, null, '', '', null
  ) ON CONFLICT (id) DO NOTHING;

  -- Create farmer user
  INSERT INTO auth.users (
    id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
    created_at, updated_at, raw_user_meta_data, raw_app_meta_data,
    is_sso_user, is_anonymous, confirmation_token, confirmation_sent_at,
    recovery_token, recovery_sent_at, email_change_token_new, email_change,
    email_change_sent_at, email_change_token_current, email_change_confirm_status,
    reauthentication_token, reauthentication_sent_at, phone, phone_change,
    phone_change_token, phone_change_sent_at
  ) VALUES (
    farmer_uuid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
    'farmer@agroguard.ai', crypt('farmer123', gen_salt('bf', 10)), now(), now(), now(),
    jsonb_build_object('full_name', 'Rafiqul Islam', 'role', 'farmer', 'avatar_url', ''),
    jsonb_build_object('provider', 'email', 'providers', ARRAY['email']::TEXT[]),
    false, false, '', null, '', null, '', '', null, '', 0, '', null, null, '', '', null
  ) ON CONFLICT (id) DO NOTHING;

  -- Insert sample crop analysis records for farmer
  INSERT INTO public.crop_analysis_records (
    id, user_id, crop_type, image_url, disease_name, disease_name_bn,
    severity, severity_percent, confidence, recommendation,
    chemical_treatment, organic_treatment, pesticide, prevention_tips,
    analysis_id, status, region, created_at
  ) VALUES
  (
    gen_random_uuid(), farmer_uuid, 'rice', '', 'Rice Blast', 'ব্লাস্ট রোগ',
    'medium'::public.severity_level, 45, 92,
    'Tricyclazole 75% WP (Beam) প্রতি লিটার পানিতে ০.৬ গ্রাম মিশিয়ে স্প্রে করুন।',
    'Tricyclazole 75% WP (Beam) — প্রতি লিটার পানিতে ০.৬ গ্রাম মিশিয়ে স্প্রে করুন।',
    'নিম পাতার নির্যাস (১:১০ অনুপাত) + সিলিকা সার প্রয়োগ করুন।',
    'Tricyclazole 75% WP (ব্র্যান্ড: Beam, Nativo)',
    ARRAY['সুষম নাইট্রোজেন সার ব্যবহার করুন', 'জমিতে পানি নিষ্কাশনের ব্যবস্থা করুন'],
    'A-0047', 'completed', 'রাজশাহী',
    NOW() - INTERVAL '4 days'
  ),
  (
    gen_random_uuid(), farmer_uuid, 'potato', '', 'Late Blight', 'নাবী ধ্বসা রোগ',
    'high'::public.severity_level, 67, 88,
    'Mancozeb 80% WP — প্রতি ১০ লিটার পানিতে ২৫ গ্রাম মিশিয়ে ৭ দিন পর পর স্প্রে।',
    'Mancozeb 80% WP — প্রতি ১০ লিটার পানিতে ২৫ গ্রাম মিশিয়ে ৭ দিন পর পর স্প্রে।',
    'কপার সালফেট ১% দ্রবণ + ভার্মি কম্পোস্ট প্রয়োগ।',
    'Mancozeb 80% WP (ব্র্যান্ড: Dithane M-45)',
    ARRAY['সন্ধ্যায় সেচ পরিহার করুন', 'আক্রান্ত গাছ দ্রুত সরিয়ে ফেলুন'],
    'A-0048', 'completed', 'মুন্সিগঞ্জ',
    NOW() - INTERVAL '3 days'
  ),
  (
    gen_random_uuid(), farmer_uuid, 'tomato', '', 'Tomato Leaf Curl Virus', 'পাতা কুঁকড়ানো ভাইরাস',
    'high'::public.severity_level, 72, 85,
    'Imidacloprid 17.8% SL — সাদামাছি দমনে প্রতি লিটার পানিতে ০.৩ মিলি।',
    'Imidacloprid 17.8% SL — সাদামাছি দমনে প্রতি লিটার পানিতে ০.৩ মিলি।',
    'হলুদ আঠালো ফাঁদ ব্যবহার করুন। নিম তেল ০.৫% স্প্রে করুন।',
    'Imidacloprid (ব্র্যান্ড: Admire, Confidor)',
    ARRAY['সাদামাছি নিয়ন্ত্রণ করুন', 'আক্রান্ত গাছ তুলে পুড়িয়ে ফেলুন'],
    'A-0049', 'completed', 'বগুড়া',
    NOW() - INTERVAL '2 days'
  ),
  (
    gen_random_uuid(), farmer_uuid, 'chili', '', 'Anthracnose', 'অ্যান্থ্রাকনোজ রোগ',
    'critical'::public.severity_level, 81, 91,
    'Carbendazim 50% WP — প্রতি লিটার পানিতে ১ গ্রাম মিশিয়ে ৭ দিন পর পর স্প্রে।',
    'Carbendazim 50% WP — প্রতি লিটার পানিতে ১ গ্রাম মিশিয়ে ৭ দিন পর পর স্প্রে।',
    'কপার অক্সিক্লোরাইড ৩% + নিম তেল ০.৫% স্প্রে করুন।',
    'Carbendazim 50% WP (ব্র্যান্ড: Bavistin)',
    ARRAY['আক্রান্ত ফল তাৎক্ষণিক সরান', 'অতিরিক্ত সেচ পরিহার করুন'],
    'A-0052', 'completed', 'যশোর',
    NOW() - INTERVAL '1 day'
  ),
  (
    gen_random_uuid(), farmer_uuid, 'onion', '', 'Purple Blotch', 'বেগুনি দাগ রোগ',
    'low'::public.severity_level, 22, 87,
    'Iprodione 50% WP — প্রতি লিটার পানিতে ১.৫ গ্রাম মিশিয়ে ১০ দিন পর পর স্প্রে।',
    'Iprodione 50% WP — প্রতি লিটার পানিতে ১.৫ গ্রাম মিশিয়ে ১০ দিন পর পর স্প্রে।',
    'ট্রাইকোডার্মা ভিরিডি জৈব ছত্রাকনাশক প্রয়োগ করুন।',
    'Iprodione 50% WP (ব্র্যান্ড: Rovral)',
    ARRAY['জমিতে পানি জমতে দেবেন না', 'পরিমিত সেচ দিন'],
    'A-0051', 'completed', 'ফরিদপুর',
    NOW() - INTERVAL '12 hours'
  )
  ON CONFLICT (id) DO NOTHING;

EXCEPTION
  WHEN OTHERS THEN
    RAISE NOTICE 'Mock data insertion failed: %', SQLERRM;
END $$;
