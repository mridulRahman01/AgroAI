-- AgroGuard AI — Settings Preferences Migration
-- Adds language_preference and notification_preferences to user_profiles

ALTER TABLE public.user_profiles
  ADD COLUMN IF NOT EXISTS language_preference TEXT DEFAULT 'bn',
  ADD COLUMN IF NOT EXISTS notification_email BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS notification_sms BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS notification_push BOOLEAN DEFAULT true;
