-- AgroGuard AI — Notification Settings Migration
-- Adds granular notification settings to user_profiles
-- Adds is_archived column to notifications table

-- Add notification settings columns to user_profiles
ALTER TABLE public.user_profiles
  ADD COLUMN IF NOT EXISTS notif_type_outbreaks BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS notif_type_analysis BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS notif_type_treatment BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS notif_frequency TEXT DEFAULT 'realtime',
  ADD COLUMN IF NOT EXISTS notif_contact_method TEXT DEFAULT 'push';

-- Add archive support to notifications
ALTER TABLE public.notifications
  ADD COLUMN IF NOT EXISTS is_archived BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS region TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS confidence_score NUMERIC(5,2) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS treatment_outcome TEXT DEFAULT NULL;

CREATE INDEX IF NOT EXISTS idx_notifications_is_archived ON public.notifications(is_archived);
CREATE INDEX IF NOT EXISTS idx_notifications_region ON public.notifications(region);

-- Update seed notifications with region data
DO $$
DECLARE
  existing_user_id UUID;
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'user_profiles'
  ) THEN
    SELECT id INTO existing_user_id FROM public.user_profiles LIMIT 1;

    IF existing_user_id IS NOT NULL THEN
      -- Insert additional sample notifications with region/confidence/treatment data
      INSERT INTO public.notifications (id, user_id, title, message, disease_type, crop_type, severity, analysis_id, is_read, notification_type, region, confidence_score, treatment_outcome, created_at)
      VALUES
        (gen_random_uuid(), existing_user_id, 'রোগ প্রাদুর্ভাব সতর্কতা', 'রূপগঞ্জে ধান ব্লাস্ট রোগের প্রাদুর্ভাব শনাক্ত হয়েছে', 'Rice Blast', 'rice', 'critical', NULL, false, 'alert', 'রূপগঞ্জ', NULL, NULL, NOW() - INTERVAL '30 minutes'),
        (gen_random_uuid(), existing_user_id, 'উচ্চ নির্ভুলতা বিশ্লেষণ', 'ঝিনাইদহে আলু লেট ব্লাইট রোগ ৯৪% নিশ্চিতভাবে শনাক্ত', 'Late Blight', 'potato', 'high', NULL, false, 'analysis', 'ঝিনাইদহ', 94.20, NULL, NOW() - INTERVAL '1 hour'),
        (gen_random_uuid(), existing_user_id, 'চিকিৎসা ফলাফল আপডেট', 'টমেটো অ্যান্থ্রাকনোজ চিকিৎসা সফল হয়েছে - ৮৫% উন্নতি', 'Anthracnose', 'tomato', 'medium', NULL, false, 'reminder', 'গাজীপুর', NULL, 'সফল', NOW() - INTERVAL '3 hours'),
        (gen_random_uuid(), existing_user_id, 'রোগ প্রাদুর্ভাব সতর্কতা', 'নরসিংদীতে গম মরিচা রোগের বিস্তার বাড়ছে', 'Rust', 'wheat', 'high', NULL, true, 'alert', 'নরসিংদী', NULL, NULL, NOW() - INTERVAL '5 hours'),
        (gen_random_uuid(), existing_user_id, 'উচ্চ নির্ভুলতা বিশ্লেষণ', 'মানিকগঞ্জে মরিচ পাউডারি মিলডিউ ৯১% নিশ্চিতভাবে শনাক্ত', 'Powdery Mildew', 'chili', 'medium', NULL, true, 'analysis', 'মানিকগঞ্জ', 91.50, NULL, NOW() - INTERVAL '1 day')
      ON CONFLICT (id) DO NOTHING;
    END IF;
  END IF;
EXCEPTION
  WHEN OTHERS THEN
    RAISE NOTICE 'Seed notification settings data failed: %', SQLERRM;
END $$;
