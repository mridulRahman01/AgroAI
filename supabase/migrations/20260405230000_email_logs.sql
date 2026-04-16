-- AgroGuard AI — Email Logs Migration
-- Tracks all farmer emails sent via Resend Edge Function
-- Supports weekly farming tips, seasonal reminders, and disease prevention alerts

-- 1. email_logs table
CREATE TABLE IF NOT EXISTS public.email_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    email TEXT NOT NULL DEFAULT '',
    email_type TEXT NOT NULL DEFAULT 'weekly_tips',
    crop_type TEXT NOT NULL DEFAULT '',
    resend_id TEXT DEFAULT NULL,
    status TEXT NOT NULL DEFAULT 'sent',
    error_message TEXT DEFAULT NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 2. Indexes
CREATE INDEX IF NOT EXISTS idx_email_logs_user_id ON public.email_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_email_logs_email_type ON public.email_logs(email_type);
CREATE INDEX IF NOT EXISTS idx_email_logs_status ON public.email_logs(status);
CREATE INDEX IF NOT EXISTS idx_email_logs_created_at ON public.email_logs(created_at DESC);

-- 3. Enable RLS
ALTER TABLE public.email_logs ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policies

-- Farmers can view their own email logs
DROP POLICY IF EXISTS "users_view_own_email_logs" ON public.email_logs;
CREATE POLICY "users_view_own_email_logs"
ON public.email_logs
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

-- Admins can view all email logs
DROP POLICY IF EXISTS "admin_view_all_email_logs" ON public.email_logs;
CREATE POLICY "admin_view_all_email_logs"
ON public.email_logs
FOR SELECT
TO authenticated
USING (public.is_admin_user());

-- Service role can insert (edge function uses service role key)
DROP POLICY IF EXISTS "service_insert_email_logs" ON public.email_logs;
CREATE POLICY "service_insert_email_logs"
ON public.email_logs
FOR INSERT
TO authenticated
WITH CHECK (true);

-- 5. Helper function: get farmers eligible for email notifications
-- This can be called by admins or scheduled jobs to check who should receive emails
CREATE OR REPLACE FUNCTION public.get_email_eligible_farmers(p_email_type TEXT DEFAULT 'weekly_tips')
RETURNS TABLE (
    farmer_id UUID,
    farmer_email TEXT,
    farmer_name TEXT,
    crop_type TEXT,
    region TEXT,
    last_email_sent TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY
    SELECT
        up.id AS farmer_id,
        up.email AS farmer_email,
        up.full_name AS farmer_name,
        COALESCE(
            (SELECT car.crop_type FROM public.crop_analysis_records car
             WHERE car.user_id = up.id
             ORDER BY car.created_at DESC LIMIT 1),
            'rice'
        ) AS crop_type,
        up.region,
        (SELECT el.created_at FROM public.email_logs el
         WHERE el.user_id = up.id AND el.email_type = p_email_type
         ORDER BY el.created_at DESC LIMIT 1) AS last_email_sent
    FROM public.user_profiles up
    WHERE
        up.role = 'farmer'
        AND up.is_active = true
        AND (up.notif_contact_method = 'email' OR up.notif_contact_method = 'all')
        AND (
            (p_email_type = 'weekly_tips' AND up.notif_type_treatment = true)
            OR (p_email_type = 'seasonal_reminder' AND up.notif_type_analysis = true)
            OR (p_email_type = 'disease_alert' AND up.notif_type_outbreaks = true)
        )
    ORDER BY up.created_at DESC;
END;
$$;

-- 6. Function: check if a farmer is due for a weekly email
-- Returns true if farmer hasn't received this email type in the past 6 days
CREATE OR REPLACE FUNCTION public.is_farmer_due_for_email(
    p_user_id UUID,
    p_email_type TEXT DEFAULT 'weekly_tips'
)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
SELECT NOT EXISTS (
    SELECT 1 FROM public.email_logs el
    WHERE el.user_id = p_user_id
      AND el.email_type = p_email_type
      AND el.status = 'sent'
      AND el.created_at >= NOW() - INTERVAL '6 days'
);
$$;
