-- Notifications table for AgroGuard AI
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL DEFAULT '',
  disease_type TEXT NOT NULL DEFAULT '',
  crop_type TEXT NOT NULL DEFAULT '',
  severity TEXT NOT NULL DEFAULT 'low',
  analysis_id UUID REFERENCES public.crop_analysis_records(id) ON DELETE SET NULL,
  is_read BOOLEAN NOT NULL DEFAULT false,
  is_dismissed BOOLEAN NOT NULL DEFAULT false,
  notification_type TEXT NOT NULL DEFAULT 'analysis',
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON public.notifications(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON public.notifications(is_read);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "users_manage_own_notifications" ON public.notifications;
CREATE POLICY "users_manage_own_notifications"
ON public.notifications
FOR ALL
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- Trigger: auto-create notification when a crop_analysis_record is inserted
CREATE OR REPLACE FUNCTION public.create_analysis_notification()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO public.notifications (
    user_id,
    title,
    message,
    disease_type,
    crop_type,
    severity,
    analysis_id,
    notification_type
  ) VALUES (
    NEW.user_id,
    'নতুন বিশ্লেষণ সম্পন্ন',
    COALESCE(NEW.disease_name_bn, NEW.disease_name, 'রোগ শনাক্ত হয়েছে') || ' - ' || COALESCE(NEW.crop_type, 'ফসল'),
    COALESCE(NEW.disease_name, 'Unknown'),
    COALESCE(NEW.crop_type, 'unknown'),
    COALESCE(NEW.severity::TEXT, 'low'),
    NEW.id,
    'analysis'
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_analysis_created ON public.crop_analysis_records;
CREATE TRIGGER on_analysis_created
  AFTER INSERT ON public.crop_analysis_records
  FOR EACH ROW
  EXECUTE FUNCTION public.create_analysis_notification();

-- Seed sample notifications for existing users
DO $$
DECLARE
  existing_user_id UUID;
  existing_analysis_id UUID;
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'user_profiles'
  ) THEN
    SELECT id INTO existing_user_id FROM public.user_profiles LIMIT 1;

    IF existing_user_id IS NOT NULL THEN
      SELECT id INTO existing_analysis_id FROM public.crop_analysis_records WHERE user_id = existing_user_id LIMIT 1;

      INSERT INTO public.notifications (id, user_id, title, message, disease_type, crop_type, severity, analysis_id, is_read, notification_type, created_at)
      VALUES
        (gen_random_uuid(), existing_user_id, 'নতুন বিশ্লেষণ সম্পন্ন', 'ধান ব্লাস্ট রোগ শনাক্ত হয়েছে - ধান', 'Rice Blast', 'rice', 'high', existing_analysis_id, false, 'analysis', NOW() - INTERVAL '10 minutes'),
        (gen_random_uuid(), existing_user_id, 'চিকিৎসা অনুস্মারক', 'আজ ছত্রাকনাশক প্রয়োগ করুন - টমেটো', 'Late Blight', 'tomato', 'medium', NULL, false, 'reminder', NOW() - INTERVAL '2 hours'),
        (gen_random_uuid(), existing_user_id, 'বিশ্লেষণ সম্পন্ন', 'আলু পাতা মোড়ানো রোগ শনাক্ত হয়েছে - আলু', 'Leaf Curl', 'potato', 'low', NULL, true, 'analysis', NOW() - INTERVAL '1 day'),
        (gen_random_uuid(), existing_user_id, 'সতর্কতা', 'গমে মরিচা রোগের ঝুঁকি বেশি', 'Rust', 'wheat', 'critical', NULL, true, 'alert', NOW() - INTERVAL '2 days'),
        (gen_random_uuid(), existing_user_id, 'নতুন বিশ্লেষণ সম্পন্ন', 'মরিচে অ্যান্থ্রাকনোজ রোগ শনাক্ত হয়েছে', 'Anthracnose', 'chili', 'medium', NULL, true, 'analysis', NOW() - INTERVAL '3 days')
      ON CONFLICT (id) DO NOTHING;
    END IF;
  END IF;
EXCEPTION
  WHEN OTHERS THEN
    RAISE NOTICE 'Seed notifications failed: %', SQLERRM;
END $$;
