-- Farming Guide Module: disease prevention tips, planting calendar, treatment FAQs, video tutorials

-- 1. Tables

CREATE TABLE IF NOT EXISTS public.disease_prevention_tips (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    crop_type TEXT NOT NULL,
    crop_name_bn TEXT NOT NULL,
    disease_name TEXT NOT NULL,
    disease_name_bn TEXT NOT NULL,
    prevention_tips TEXT[] NOT NULL DEFAULT '{}',
    symptoms TEXT NOT NULL DEFAULT '',
    severity_level TEXT NOT NULL DEFAULT 'medium',
    season TEXT NOT NULL DEFAULT 'all',
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS public.planting_calendar (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    crop_type TEXT NOT NULL,
    crop_name_bn TEXT NOT NULL,
    sowing_months TEXT[] NOT NULL DEFAULT '{}',
    harvesting_months TEXT[] NOT NULL DEFAULT '{}',
    season TEXT NOT NULL,
    soil_type TEXT NOT NULL DEFAULT '',
    notes TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS public.treatment_faqs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    question TEXT NOT NULL,
    question_bn TEXT NOT NULL,
    answer TEXT NOT NULL,
    answer_bn TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'general',
    crop_type TEXT,
    tags TEXT[] NOT NULL DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS public.video_tutorials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    title_bn TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    description_bn TEXT NOT NULL DEFAULT '',
    youtube_url TEXT NOT NULL,
    thumbnail_url TEXT NOT NULL DEFAULT '',
    category TEXT NOT NULL DEFAULT 'general',
    crop_type TEXT,
    duration_minutes INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 2. Indexes

CREATE INDEX IF NOT EXISTS idx_disease_tips_crop_type ON public.disease_prevention_tips(crop_type);
CREATE INDEX IF NOT EXISTS idx_planting_calendar_crop_type ON public.planting_calendar(crop_type);
CREATE INDEX IF NOT EXISTS idx_treatment_faqs_category ON public.treatment_faqs(category);
CREATE INDEX IF NOT EXISTS idx_video_tutorials_category ON public.video_tutorials(category);

-- 3. Enable RLS

ALTER TABLE public.disease_prevention_tips ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.planting_calendar ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.treatment_faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.video_tutorials ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policies (public read for guide content)

DROP POLICY IF EXISTS "public_read_disease_tips" ON public.disease_prevention_tips;
CREATE POLICY "public_read_disease_tips" ON public.disease_prevention_tips
FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "public_read_planting_calendar" ON public.planting_calendar;
CREATE POLICY "public_read_planting_calendar" ON public.planting_calendar
FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "public_read_treatment_faqs" ON public.treatment_faqs;
CREATE POLICY "public_read_treatment_faqs" ON public.treatment_faqs
FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "public_read_video_tutorials" ON public.video_tutorials;
CREATE POLICY "public_read_video_tutorials" ON public.video_tutorials
FOR SELECT TO public USING (true);

-- Admin write policies
DROP POLICY IF EXISTS "admin_manage_disease_tips" ON public.disease_prevention_tips;
CREATE POLICY "admin_manage_disease_tips" ON public.disease_prevention_tips
FOR ALL TO authenticated
USING (
    EXISTS (SELECT 1 FROM public.user_profiles WHERE id = auth.uid() AND role = 'admin')
)
WITH CHECK (
    EXISTS (SELECT 1 FROM public.user_profiles WHERE id = auth.uid() AND role = 'admin')
);

DROP POLICY IF EXISTS "admin_manage_planting_calendar" ON public.planting_calendar;
CREATE POLICY "admin_manage_planting_calendar" ON public.planting_calendar
FOR ALL TO authenticated
USING (
    EXISTS (SELECT 1 FROM public.user_profiles WHERE id = auth.uid() AND role = 'admin')
)
WITH CHECK (
    EXISTS (SELECT 1 FROM public.user_profiles WHERE id = auth.uid() AND role = 'admin')
);

DROP POLICY IF EXISTS "admin_manage_treatment_faqs" ON public.treatment_faqs;
CREATE POLICY "admin_manage_treatment_faqs" ON public.treatment_faqs
FOR ALL TO authenticated
USING (
    EXISTS (SELECT 1 FROM public.user_profiles WHERE id = auth.uid() AND role = 'admin')
)
WITH CHECK (
    EXISTS (SELECT 1 FROM public.user_profiles WHERE id = auth.uid() AND role = 'admin')
);

DROP POLICY IF EXISTS "admin_manage_video_tutorials" ON public.video_tutorials;
CREATE POLICY "admin_manage_video_tutorials" ON public.video_tutorials
FOR ALL TO authenticated
USING (
    EXISTS (SELECT 1 FROM public.user_profiles WHERE id = auth.uid() AND role = 'admin')
)
WITH CHECK (
    EXISTS (SELECT 1 FROM public.user_profiles WHERE id = auth.uid() AND role = 'admin')
);

-- 5. Mock Data

DO $$
BEGIN
    -- Disease Prevention Tips
    INSERT INTO public.disease_prevention_tips (crop_type, crop_name_bn, disease_name, disease_name_bn, prevention_tips, symptoms, severity_level, season)
    VALUES
        ('rice', 'ধান', 'Blast Disease', 'ব্লাস্ট রোগ',
         ARRAY['সুষম সার ব্যবহার করুন', 'রোগ প্রতিরোধী জাত ব্যবহার করুন', 'ক্ষেতে পানি নিষ্কাশন নিশ্চিত করুন', 'ট্রাইসাইক্লাজল ছত্রাকনাশক স্প্রে করুন'],
         'পাতায় ধূসর-সাদা দাগ, শীষ পচে যাওয়া', 'high', 'kharif'),
        ('rice', 'ধান', 'Bacterial Leaf Blight', 'ব্যাকটেরিয়াল লিফ ব্লাইট',
         ARRAY['সুস্থ বীজ ব্যবহার করুন', 'অতিরিক্ত নাইট্রোজেন সার পরিহার করুন', 'আক্রান্ত গাছ সরিয়ে ফেলুন', 'কপার অক্সিক্লোরাইড স্প্রে করুন'],
         'পাতার কিনারা হলুদ হয়ে শুকিয়ে যায়', 'high', 'kharif'),
        ('potato', 'আলু', 'Late Blight', 'লেট ব্লাইট',
         ARRAY['রোগমুক্ত বীজ আলু ব্যবহার করুন', 'মেটালাক্সিল ছত্রাকনাশক প্রয়োগ করুন', 'ক্ষেতে বায়ু চলাচল নিশ্চিত করুন', 'আর্দ্র আবহাওয়ায় সতর্ক থাকুন'],
         'পাতায় বাদামি দাগ, সাদা ছত্রাক দেখা যায়', 'critical', 'rabi'),
        ('tomato', 'টমেটো', 'Early Blight', 'আর্লি ব্লাইট',
         ARRAY['ফসল আবর্তন করুন', 'ম্যানকোজেব স্প্রে করুন', 'গাছের গোড়ায় পানি দিন', 'আক্রান্ত পাতা সংগ্রহ করে পুড়িয়ে ফেলুন'],
         'পাতায় গাঢ় বাদামি গোলাকার দাগ', 'medium', 'rabi'),
        ('wheat', 'গম', 'Rust Disease', 'মরিচা রোগ',
         ARRAY['প্রতিরোধী জাত ব্যবহার করুন', 'প্রোপিকোনাজল ছত্রাকনাশক স্প্রে করুন', 'সময়মতো বপন করুন', 'ক্ষেত পরিষ্কার রাখুন'],
         'পাতা ও কাণ্ডে কমলা-বাদামি গুঁড়া দাগ', 'high', 'rabi'),
        ('jute', 'পাট', 'Stem Rot', 'কাণ্ড পচা রোগ',
         ARRAY['সুষম সার ব্যবহার করুন', 'ক্ষেতে পানি জমতে দেবেন না', 'কার্বেন্ডাজিম স্প্রে করুন', 'আক্রান্ত গাছ তুলে ফেলুন'],
         'কাণ্ডের গোড়া পচে যায়, গাছ হেলে পড়ে', 'medium', 'kharif'),
        ('maize', 'ভুট্টা', 'Leaf Spot', 'পাতার দাগ রোগ',
         ARRAY['রোগ প্রতিরোধী জাত ব্যবহার করুন', 'ম্যানকোজেব স্প্রে করুন', 'সুষম সার প্রয়োগ করুন', 'ক্ষেত পরিষ্কার রাখুন'],
         'পাতায় ছোট ছোট বাদামি দাগ', 'low', 'kharif'),
        ('mustard', 'সরিষা', 'Alternaria Blight', 'অল্টারনারিয়া ব্লাইট',
         ARRAY['সুস্থ বীজ ব্যবহার করুন', 'ইপ্রোডিওন স্প্রে করুন', 'সময়মতো বপন করুন', 'ক্ষেতে বায়ু চলাচল নিশ্চিত করুন'],
         'পাতায় গোলাকার বাদামি দাগ, হলুদ বলয়', 'medium', 'rabi')
    ON CONFLICT (id) DO NOTHING;

    -- Planting Calendar
    INSERT INTO public.planting_calendar (crop_type, crop_name_bn, sowing_months, harvesting_months, season, soil_type, notes)
    VALUES
        ('rice', 'ধান (আমন)', ARRAY['জুন', 'জুলাই'], ARRAY['নভেম্বর', 'ডিসেম্বর'], 'kharif', 'দোআঁশ মাটি', 'বন্যামুক্ত জমিতে চাষ করুন। রোপণের আগে জমি ভালোভাবে চাষ দিন।'),
        ('rice', 'ধান (বোরো)', ARRAY['ডিসেম্বর', 'জানুয়ারি'], ARRAY['এপ্রিল', 'মে'], 'rabi', 'দোআঁশ মাটি', 'সেচের ব্যবস্থা নিশ্চিত করুন। উচ্চফলনশীল জাত ব্যবহার করুন।'),
        ('potato', 'আলু', ARRAY['অক্টোবর', 'নভেম্বর'], ARRAY['ফেব্রুয়ারি', 'মার্চ'], 'rabi', 'বেলে দোআঁশ মাটি', 'রোগমুক্ত বীজ আলু ব্যবহার করুন। হিমাগারে সংরক্ষিত বীজ ভালো।'),
        ('tomato', 'টমেটো', ARRAY['সেপ্টেম্বর', 'অক্টোবর'], ARRAY['জানুয়ারি', 'ফেব্রুয়ারি'], 'rabi', 'দোআঁশ মাটি', 'চারা রোপণের আগে জমিতে জৈব সার দিন। নিয়মিত সেচ দিন।'),
        ('wheat', 'গম', ARRAY['নভেম্বর', 'ডিসেম্বর'], ARRAY['মার্চ', 'এপ্রিল'], 'rabi', 'দোআঁশ মাটি', 'সময়মতো বপন করুন। দেরিতে বপনে ফলন কমে।'),
        ('jute', 'পাট', ARRAY['মার্চ', 'এপ্রিল'], ARRAY['জুলাই', 'আগস্ট'], 'kharif', 'দোআঁশ মাটি', 'পানি নিষ্কাশনের ব্যবস্থা রাখুন। ঘন বপন পরিহার করুন।'),
        ('maize', 'ভুট্টা', ARRAY['অক্টোবর', 'নভেম্বর'], ARRAY['মার্চ', 'এপ্রিল'], 'rabi', 'বেলে দোআঁশ মাটি', 'সুষম সার ব্যবহার করুন। পরাগায়নের সময় সেচ দিন।'),
        ('mustard', 'সরিষা', ARRAY['অক্টোবর', 'নভেম্বর'], ARRAY['ফেব্রুয়ারি', 'মার্চ'], 'rabi', 'দোআঁশ মাটি', 'ফুল আসার সময় সেচ দিন। পাকার আগে কাটুন।')
    ON CONFLICT (id) DO NOTHING;

    -- Treatment FAQs
    INSERT INTO public.treatment_faqs (question, question_bn, answer, answer_bn, category, crop_type, tags)
    VALUES
        ('What is the best fungicide for rice blast?', 'ধানের ব্লাস্ট রোগের জন্য সেরা ছত্রাকনাশক কোনটি?',
         'Tricyclazole (Beam) is the most effective fungicide for rice blast. Apply at 0.6g per liter of water when symptoms first appear.',
         'ট্রাইসাইক্লাজল (বিম) ধানের ব্লাস্ট রোগের জন্য সবচেয়ে কার্যকর ছত্রাকনাশক। প্রথম লক্ষণ দেখা দিলে প্রতি লিটার পানিতে ০.৬ গ্রাম মিশিয়ে স্প্রে করুন।',
         'treatment', 'rice', ARRAY['fungicide', 'blast', 'rice']),
        ('How to prevent late blight in potatoes?', 'আলুর লেট ব্লাইট কীভাবে প্রতিরোধ করবেন?',
         'Use certified disease-free seed potatoes, apply Metalaxyl + Mancozeb fungicide preventively, ensure good drainage, and avoid overhead irrigation.',
         'সার্টিফাইড রোগমুক্ত বীজ আলু ব্যবহার করুন, প্রতিরোধমূলকভাবে মেটালাক্সিল + ম্যানকোজেব ছত্রাকনাশক প্রয়োগ করুন, ভালো নিষ্কাশন নিশ্চিত করুন এবং উপর থেকে সেচ পরিহার করুন।',
         'prevention', 'potato', ARRAY['late blight', 'potato', 'prevention']),
        ('When should I apply pesticides?', 'কখন কীটনাশক প্রয়োগ করা উচিত?',
         'Apply pesticides in the early morning or late evening to avoid harming beneficial insects and to reduce evaporation. Never spray during rain or strong wind.',
         'উপকারী পোকামাকড়ের ক্ষতি এড়াতে এবং বাষ্পীভবন কমাতে সকাল বা সন্ধ্যায় কীটনাশক প্রয়োগ করুন। বৃষ্টি বা তীব্র বাতাসে কখনো স্প্রে করবেন না।',
         'general', NULL, ARRAY['pesticide', 'timing', 'application']),
        ('What is integrated pest management?', 'সমন্বিত বালাই ব্যবস্থাপনা কী?',
         'IPM combines biological, cultural, physical, and chemical methods to manage pests with minimum environmental impact. It includes crop rotation, resistant varieties, natural predators, and targeted pesticide use.',
         'আইপিএম জৈবিক, সাংস্কৃতিক, শারীরিক এবং রাসায়নিক পদ্ধতির সমন্বয়ে ন্যূনতম পরিবেশগত প্রভাবে বালাই ব্যবস্থাপনা করে। এতে ফসল আবর্তন, প্রতিরোধী জাত, প্রাকৃতিক শিকারি এবং লক্ষ্যভিত্তিক কীটনাশক ব্যবহার অন্তর্ভুক্ত।',
         'general', NULL, ARRAY['IPM', 'pest management', 'organic']),
        ('How to treat bacterial leaf blight in rice?', 'ধানের ব্যাকটেরিয়াল লিফ ব্লাইট কীভাবে চিকিৎসা করবেন?',
         'Remove infected plants, avoid excess nitrogen fertilizer, apply Copper Oxychloride at 3g per liter, and ensure proper water management.',
         'আক্রান্ত গাছ সরিয়ে ফেলুন, অতিরিক্ত নাইট্রোজেন সার পরিহার করুন, প্রতি লিটারে ৩ গ্রাম কপার অক্সিক্লোরাইড প্রয়োগ করুন এবং সঠিক পানি ব্যবস্থাপনা নিশ্চিত করুন।',
         'treatment', 'rice', ARRAY['bacterial', 'rice', 'copper']),
        ('What organic treatments work for tomato diseases?', 'টমেটো রোগের জন্য কোন জৈব চিকিৎসা কার্যকর?',
         'Neem oil spray (5ml per liter), baking soda solution (1 tsp per liter), and compost tea are effective organic treatments. Ensure good air circulation and avoid wetting leaves.',
         'নিম তেল স্প্রে (প্রতি লিটারে ৫ মিলি), বেকিং সোডা দ্রবণ (প্রতি লিটারে ১ চা চামচ) এবং কম্পোস্ট চা কার্যকর জৈব চিকিৎসা। ভালো বায়ু চলাচল নিশ্চিত করুন এবং পাতা ভেজানো পরিহার করুন।',
         'organic', 'tomato', ARRAY['organic', 'neem', 'tomato']),
        ('How often should I water my crops?', 'কত ঘন ঘন ফসলে পানি দেওয়া উচিত?',
         'Watering frequency depends on crop type, soil, and weather. Generally, water when the top 2-3 inches of soil are dry. Avoid overwatering as it promotes fungal diseases.',
         'সেচের ঘনত্ব ফসলের ধরন, মাটি এবং আবহাওয়ার উপর নির্ভর করে। সাধারণত মাটির উপরের ২-৩ ইঞ্চি শুকিয়ে গেলে পানি দিন। অতিরিক্ত পানি ছত্রাক রোগ বাড়ায়।',
         'general', NULL, ARRAY['irrigation', 'watering', 'soil'])
    ON CONFLICT (id) DO NOTHING;

    -- Video Tutorials
    INSERT INTO public.video_tutorials (title, title_bn, description, description_bn, youtube_url, thumbnail_url, category, crop_type, duration_minutes)
    VALUES
        ('Rice Blast Disease Management', 'ধানের ব্লাস্ট রোগ ব্যবস্থাপনা',
         'Learn how to identify and manage rice blast disease effectively using integrated pest management techniques.',
         'সমন্বিত বালাই ব্যবস্থাপনা কৌশল ব্যবহার করে ধানের ব্লাস্ট রোগ কার্যকরভাবে চিহ্নিত ও ব্যবস্থাপনা করতে শিখুন।',
         'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
         'disease', 'rice', 12),
        ('Potato Late Blight Prevention', 'আলুর লেট ব্লাইট প্রতিরোধ',
         'Step-by-step guide to preventing late blight in potatoes, including seed selection and fungicide application.',
         'বীজ নির্বাচন এবং ছত্রাকনাশক প্রয়োগ সহ আলুর লেট ব্লাইট প্রতিরোধের ধাপে ধাপে গাইড।',
         'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
         'disease', 'potato', 15),
        ('Seasonal Planting Guide for Bangladesh', 'বাংলাদেশের জন্য মৌসুমী রোপণ গাইড',
         'Complete guide to seasonal crop planning in Bangladesh covering kharif and rabi seasons.',
         'খরিফ ও রবি মৌসুম কভার করে বাংলাদেশে মৌসুমী ফসল পরিকল্পনার সম্পূর্ণ গাইড।',
         'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
         'planting', NULL, 20),
        ('Organic Pest Control Methods', 'জৈব বালাই নিয়ন্ত্রণ পদ্ধতি',
         'Discover effective organic methods to control pests without harmful chemicals, including neem oil and companion planting.',
         'নিম তেল এবং সঙ্গী রোপণ সহ ক্ষতিকর রাসায়নিক ছাড়াই কার্যকর জৈব বালাই নিয়ন্ত্রণ পদ্ধতি আবিষ্কার করুন।',
         'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
         'organic', NULL, 18),
        ('Wheat Rust Disease Control', 'গমের মরিচা রোগ নিয়ন্ত্রণ',
         'Comprehensive tutorial on identifying and controlling rust diseases in wheat crops.',
         'গম ফসলে মরিচা রোগ চিহ্নিত ও নিয়ন্ত্রণের বিস্তারিত টিউটোরিয়াল।',
         'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
         'disease', 'wheat', 14),
        ('Soil Preparation for Vegetable Farming', 'সবজি চাষের জন্য মাটি প্রস্তুতি',
         'Learn proper soil preparation techniques for vegetable farming including composting and pH management.',
         'কম্পোস্টিং এবং পিএইচ ব্যবস্থাপনা সহ সবজি চাষের জন্য সঠিক মাটি প্রস্তুতির কৌশল শিখুন।',
         'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
         'planting', NULL, 22),
        ('IPM for Rice Farmers', 'ধান চাষিদের জন্য আইপিএম',
         'Introduction to Integrated Pest Management specifically designed for rice farmers in Bangladesh.',
         'বাংলাদেশের ধান চাষিদের জন্য বিশেষভাবে ডিজাইন করা সমন্বিত বালাই ব্যবস্থাপনার পরিচিতি।',
         'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
         'general', 'rice', 25),
        ('Tomato Disease Identification', 'টমেটো রোগ সনাক্তকরণ',
         'Visual guide to identifying common tomato diseases including early blight, late blight, and bacterial wilt.',
         'আর্লি ব্লাইট, লেট ব্লাইট এবং ব্যাকটেরিয়াল উইল্ট সহ সাধারণ টমেটো রোগ সনাক্তকরণের ভিজ্যুয়াল গাইড।',
         'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
         'disease', 'tomato', 16)
    ON CONFLICT (id) DO NOTHING;

EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Mock data insertion failed: %', SQLERRM;
END $$;
