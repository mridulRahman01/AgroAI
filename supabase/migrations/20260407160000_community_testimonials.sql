-- Community Testimonials & Ratings System
-- Stores farmer success stories, treatment outcomes, and app satisfaction ratings

CREATE TABLE IF NOT EXISTS public.community_testimonials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    farmer_name TEXT NOT NULL,
    location TEXT NOT NULL,
    crop_type TEXT NOT NULL,
    story TEXT NOT NULL,
    treatment_outcome TEXT,
    app_rating INTEGER NOT NULL CHECK (app_rating >= 1 AND app_rating <= 5),
    is_approved BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_community_testimonials_user_id ON public.community_testimonials(user_id);
CREATE INDEX IF NOT EXISTS idx_community_testimonials_is_approved ON public.community_testimonials(is_approved);
CREATE INDEX IF NOT EXISTS idx_community_testimonials_created_at ON public.community_testimonials(created_at DESC);

ALTER TABLE public.community_testimonials ENABLE ROW LEVEL SECURITY;

-- Public can read approved testimonials
DROP POLICY IF EXISTS "public_read_approved_testimonials" ON public.community_testimonials;
CREATE POLICY "public_read_approved_testimonials"
ON public.community_testimonials
FOR SELECT
TO public
USING (is_approved = true);

-- Authenticated users can insert their own testimonials
DROP POLICY IF EXISTS "users_insert_own_testimonials" ON public.community_testimonials;
CREATE POLICY "users_insert_own_testimonials"
ON public.community_testimonials
FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

-- Authenticated users can update their own testimonials
DROP POLICY IF EXISTS "users_update_own_testimonials" ON public.community_testimonials;
CREATE POLICY "users_update_own_testimonials"
ON public.community_testimonials
FOR UPDATE
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- Authenticated users can delete their own testimonials
DROP POLICY IF EXISTS "users_delete_own_testimonials" ON public.community_testimonials;
CREATE POLICY "users_delete_own_testimonials"
ON public.community_testimonials
FOR DELETE
TO authenticated
USING (user_id = auth.uid());

-- Admins can manage all testimonials
DROP POLICY IF EXISTS "admin_manage_all_testimonials" ON public.community_testimonials;
CREATE POLICY "admin_manage_all_testimonials"
ON public.community_testimonials
FOR ALL
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.user_profiles up
        WHERE up.id = auth.uid() AND up.role = 'admin'
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.user_profiles up
        WHERE up.id = auth.uid() AND up.role = 'admin'
    )
);

-- Allow unauthenticated users to submit testimonials (guest submissions)
DROP POLICY IF EXISTS "guest_insert_testimonials" ON public.community_testimonials;
CREATE POLICY "guest_insert_testimonials"
ON public.community_testimonials
FOR INSERT
TO public
WITH CHECK (user_id IS NULL);

-- Mock approved testimonials
DO $$
BEGIN
    INSERT INTO public.community_testimonials (
        id, farmer_name, location, crop_type, story, treatment_outcome, app_rating, is_approved, created_at
    ) VALUES
    (
        gen_random_uuid(),
        'মোঃ রফিকুল ইসলাম',
        'নওগাঁ, রাজশাহী',
        'ধান',
        'এই বছর আমার ধানে ব্লাস্ট রোগ দেখা দিয়েছিল। AgroGuard AI দিয়ে ছবি তুলে মাত্র কয়েক সেকেন্ডে রোগ ধরা পড়ল এবং সঠিক ওষুধের নাম পেলাম। ফসল রক্ষা হয়েছে এবং এই বছর ভালো ফলন পেয়েছি।',
        'ব্লাস্ট রোগ সম্পূর্ণ নিরাময় হয়েছে, ফলন ৩০% বৃদ্ধি পেয়েছে',
        5,
        true,
        NOW() - INTERVAL '10 days'
    ),
    (
        gen_random_uuid(),
        'শাহানা বেগম',
        'মুন্সিগঞ্জ, ঢাকা',
        'আলু',
        'বাংলায় AI চ্যাটবটে কথা বলতে পারি — এটা আমার জন্য অনেক সহজ। আলুর লেট ব্লাইট রোগের জন্য জৈব চিকিৎসা পেলাম। খুবই কাজে লেগেছে এবং খরচও অনেক কম হয়েছে।',
        'লেট ব্লাইট নিয়ন্ত্রণে এসেছে, জৈব পদ্ধতিতে চিকিৎসা সফল',
        5,
        true,
        NOW() - INTERVAL '15 days'
    ),
    (
        gen_random_uuid(),
        'আবু সাঈদ মিয়া',
        'বগুড়া, রাজশাহী',
        'টমেটো',
        'আগে কৃষি অফিসে যেতে হতো রোগের কথা জানতে। এখন মোবাইলে ছবি তুলে সাথে সাথে জানতে পারি। অ্যাপটি সহজ এবং দ্রুত কাজ করে। আমার টমেটো বাগান এখন অনেক ভালো।',
        'টমেটোর ভাইরাস রোগ চিহ্নিত করে সময়মতো চিকিৎসা দেওয়া সম্ভব হয়েছে',
        5,
        true,
        NOW() - INTERVAL '20 days'
    ),
    (
        gen_random_uuid(),
        'সুলতানা রহমান',
        'যশোর, খুলনা',
        'মরিচ',
        'মরিচের ভাইরাস রোগ চেনা আমার পক্ষে কঠিন ছিল। AgroGuard AI সাথে সাথে চিনে ফেলে এবং কোন কীটনাশক ব্যবহার করবো তাও জানিয়ে দেয়। এখন আমার মরিচ ক্ষেত অনেক সুস্থ।',
        'মরিচের ভাইরাস রোগ নিয়ন্ত্রণে এসেছে, উৎপাদন বেড়েছে',
        4,
        true,
        NOW() - INTERVAL '25 days'
    ),
    (
        gen_random_uuid(),
        'মোঃ কামাল হোসেন',
        'দিনাজপুর, রংপুর',
        'গম',
        'গমের মরিচা রোগ দেখা দিলে আমি খুব চিন্তিত হয়ে পড়েছিলাম। AgroGuard AI ব্যবহার করে রোগ শনাক্ত করলাম এবং সঠিক ওষুধ প্রয়োগ করলাম। এখন আমার গম ক্ষেত সুস্থ।',
        'গমের মরিচা রোগ সম্পূর্ণ নিরাময় হয়েছে',
        5,
        true,
        NOW() - INTERVAL '30 days'
    ),
    (
        gen_random_uuid(),
        'রহিমা খাতুন',
        'ময়মনসিংহ',
        'সবজি',
        'আমি বিভিন্ন সবজি চাষ করি। AgroGuard AI আমাকে প্রতিটি সবজির রোগ চিহ্নিত করতে এবং সঠিক চিকিৎসা দিতে সাহায্য করেছে। এই অ্যাপ ছাড়া আমার চাষাবাদ কল্পনাও করতে পারি না।',
        'বিভিন্ন সবজির রোগ সময়মতো চিহ্নিত করে ক্ষতি এড়ানো সম্ভব হয়েছে',
        5,
        true,
        NOW() - INTERVAL '35 days'
    )
    ON CONFLICT (id) DO NOTHING;
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Mock data insertion failed: %', SQLERRM;
END $$;
