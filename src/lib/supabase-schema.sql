-- ==========================================================
-- SHAIDS WEB PLATFORM - COMPLETE SUPABASE SCHEMA FROM SCRATCH
-- Execute this script in your Supabase SQL Editor:
-- https://supabase.com/dashboard/project/_/sql
-- ==========================================================

-- 1. Enable Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. Clean Existing Tables (Fresh Build from Scratch)
DROP TABLE IF EXISTS public.events CASCADE;
DROP TABLE IF EXISTS public.team CASCADE;
DROP TABLE IF EXISTS public.staff CASCADE;
DROP TABLE IF EXISTS public.resources CASCADE;
DROP TABLE IF EXISTS public.projects CASCADE;
DROP TABLE IF EXISTS public.nptel CASCADE;
DROP TABLE IF EXISTS public.highlights CASCADE;
DROP TABLE IF EXISTS public.fest_sub_events CASCADE;
DROP TABLE IF EXISTS public.fest_galleries CASCADE;
DROP TABLE IF EXISTS public.toppers CASCADE;
DROP TABLE IF EXISTS public.domain_awards CASCADE;
DROP TABLE IF EXISTS public.home_config CASCADE;

-- 3. Create Events Table
CREATE TABLE public.events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    long_description TEXT,
    date TEXT NOT NULL,
    end_date TEXT,
    time TEXT,
    location TEXT NOT NULL,
    image_url TEXT,
    type TEXT DEFAULT 'Workshop',
    category TEXT DEFAULT 'Technical Event',
    organizer TEXT DEFAULT 'SHAIDS Core Team',
    brochure_url TEXT,
    registration_url TEXT,
    has_registration BOOLEAN DEFAULT true,
    is_past BOOLEAN DEFAULT false,
    academic_year TEXT DEFAULT '2026-27',
    gallery_images TEXT[] DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Create Team Members Table
CREATE TABLE public.team (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    category TEXT DEFAULT 'Core Office Bearers',
    image_url TEXT,
    github TEXT,
    linkedin TEXT,
    instagram TEXT,
    email TEXT,
    bio TEXT,
    graduation_year TEXT,
    academic_year TEXT DEFAULT '2026-27',
    skills TEXT[] DEFAULT '{}',
    achievements TEXT[] DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Create Staff / Faculty Table
CREATE TABLE public.staff (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    designation TEXT NOT NULL,
    department TEXT DEFAULT 'Artificial Intelligence & Data Science',
    qualification TEXT,
    expertise TEXT[] DEFAULT '{}',
    email TEXT,
    image_url TEXT,
    bio TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Create Resources Table
CREATE TABLE public.resources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    link TEXT NOT NULL,
    tags TEXT[] DEFAULT '{}',
    author TEXT DEFAULT 'SHAIDS Technical Team',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Create Projects Table
CREATE TABLE public.projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    abstract TEXT NOT NULL,
    team TEXT[] DEFAULT '{}',
    advisor TEXT NOT NULL,
    tech_stack TEXT[] DEFAULT '{}',
    image TEXT,
    gallery TEXT[] DEFAULT '{}',
    academic_year TEXT DEFAULT '2026-27',
    github TEXT,
    demo TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Create NPTEL Certifications Table
CREATE TABLE public.nptel (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    course TEXT NOT NULL,
    cert TEXT NOT NULL,
    score TEXT NOT NULL,
    year TEXT NOT NULL,
    academic_year TEXT DEFAULT '2026-27',
    is_faculty BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. Create Department Highlights Table
CREATE TABLE public.highlights (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    team TEXT NOT NULL,
    location TEXT NOT NULL,
    date TEXT NOT NULL,
    description TEXT NOT NULL,
    achievement TEXT,
    image TEXT,
    gallery TEXT[] DEFAULT '{}',
    academic_year TEXT DEFAULT '2026-27',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. Create Fest Sub-Events Table
CREATE TABLE public.fest_sub_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    fest_id TEXT NOT NULL,
    title TEXT NOT NULL,
    organizer TEXT NOT NULL,
    winner TEXT NOT NULL,
    runner_up TEXT NOT NULL,
    desc_text TEXT NOT NULL,
    detailed_info TEXT,
    image TEXT,
    academic_year TEXT DEFAULT '2026-27',
    event_gallery TEXT[] DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. Create Fest Galleries Table
CREATE TABLE public.fest_galleries (
    id TEXT PRIMARY KEY,
    gallery TEXT[] DEFAULT '{}',
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. Create Toppers Table
CREATE TABLE public.toppers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sem_type TEXT NOT NULL,
    year_batch TEXT NOT NULL,
    rank TEXT NOT NULL,
    name TEXT NOT NULL,
    sgpa TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 13. Create Domain Awards Table
CREATE TABLE public.domain_awards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    recipient TEXT NOT NULL,
    domain TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 14. Create Home Page Config Table
CREATE TABLE public.home_config (
    id TEXT PRIMARY KEY DEFAULT 'default',
    hero_headline TEXT DEFAULT 'Empowering Tomorrow with AI & Data Science',
    hero_subtitle TEXT DEFAULT 'Department of Artificial Intelligence & Data Science Student Council',
    announcement_text TEXT DEFAULT '🚀 Tech Symposium 2026 Registration Open Now!',
    about_text TEXT DEFAULT 'SHAIDS (Student Association of Artificial Intelligence & Data Science) is dedicated to fostering innovation, technical growth, and collaborative learning.',
    stat_members TEXT DEFAULT '250+',
    stat_events TEXT DEFAULT '18+',
    stat_workshops TEXT DEFAULT '12+',
    image_events TEXT,
    image_team TEXT,
    image_resources TEXT,
    image_staff TEXT,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==========================================================
-- ROW LEVEL SECURITY (RLS) & POLICIES
-- ==========================================================

ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nptel ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.highlights ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fest_sub_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fest_galleries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.toppers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.domain_awards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.home_config ENABLE ROW LEVEL SECURITY;

-- Public read (anon SELECT) + authenticated-only writes (INSERT / UPDATE / DELETE)
CREATE POLICY "Public Read Events" ON public.events FOR SELECT USING (true);
CREATE POLICY "Auth Write Events" ON public.events FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Auth Update Events" ON public.events FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Auth Delete Events" ON public.events FOR DELETE USING (auth.role() = 'authenticated');

CREATE POLICY "Public Read Team" ON public.team FOR SELECT USING (true);
CREATE POLICY "Auth Write Team" ON public.team FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Auth Update Team" ON public.team FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Auth Delete Team" ON public.team FOR DELETE USING (auth.role() = 'authenticated');

CREATE POLICY "Public Read Staff" ON public.staff FOR SELECT USING (true);
CREATE POLICY "Auth Write Staff" ON public.staff FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Auth Update Staff" ON public.staff FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Auth Delete Staff" ON public.staff FOR DELETE USING (auth.role() = 'authenticated');

CREATE POLICY "Public Read Resources" ON public.resources FOR SELECT USING (true);
CREATE POLICY "Auth Write Resources" ON public.resources FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Auth Update Resources" ON public.resources FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Auth Delete Resources" ON public.resources FOR DELETE USING (auth.role() = 'authenticated');

CREATE POLICY "Public Read Projects" ON public.projects FOR SELECT USING (true);
CREATE POLICY "Auth Write Projects" ON public.projects FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Auth Update Projects" ON public.projects FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Auth Delete Projects" ON public.projects FOR DELETE USING (auth.role() = 'authenticated');

CREATE POLICY "Public Read NPTEL" ON public.nptel FOR SELECT USING (true);
CREATE POLICY "Auth Write NPTEL" ON public.nptel FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Auth Update NPTEL" ON public.nptel FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Auth Delete NPTEL" ON public.nptel FOR DELETE USING (auth.role() = 'authenticated');

CREATE POLICY "Public Read Highlights" ON public.highlights FOR SELECT USING (true);
CREATE POLICY "Auth Write Highlights" ON public.highlights FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Auth Update Highlights" ON public.highlights FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Auth Delete Highlights" ON public.highlights FOR DELETE USING (auth.role() = 'authenticated');

CREATE POLICY "Public Read FestSubEvents" ON public.fest_sub_events FOR SELECT USING (true);
CREATE POLICY "Auth Write FestSubEvents" ON public.fest_sub_events FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Auth Update FestSubEvents" ON public.fest_sub_events FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Auth Delete FestSubEvents" ON public.fest_sub_events FOR DELETE USING (auth.role() = 'authenticated');

CREATE POLICY "Public Read FestGalleries" ON public.fest_galleries FOR SELECT USING (true);
CREATE POLICY "Auth Write FestGalleries" ON public.fest_galleries FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Auth Update FestGalleries" ON public.fest_galleries FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Auth Delete FestGalleries" ON public.fest_galleries FOR DELETE USING (auth.role() = 'authenticated');

CREATE POLICY "Public Read Toppers" ON public.toppers FOR SELECT USING (true);
CREATE POLICY "Auth Write Toppers" ON public.toppers FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Auth Update Toppers" ON public.toppers FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Auth Delete Toppers" ON public.toppers FOR DELETE USING (auth.role() = 'authenticated');

CREATE POLICY "Public Read DomainAwards" ON public.domain_awards FOR SELECT USING (true);
CREATE POLICY "Auth Write DomainAwards" ON public.domain_awards FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Auth Update DomainAwards" ON public.domain_awards FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Auth Delete DomainAwards" ON public.domain_awards FOR DELETE USING (auth.role() = 'authenticated');

CREATE POLICY "Public Read HomeConfig" ON public.home_config FOR SELECT USING (true);
CREATE POLICY "Auth Write HomeConfig" ON public.home_config FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Auth Update HomeConfig" ON public.home_config FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Auth Delete HomeConfig" ON public.home_config FOR DELETE USING (auth.role() = 'authenticated');

-- ==========================================================
-- STORAGE BUCKET CREATION & POLICIES
-- ==========================================================

INSERT INTO storage.buckets (id, name, public)
VALUES ('shaids-assets', 'shaids-assets', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "Public Read Access on shaids-assets" ON storage.objects;
DROP POLICY IF EXISTS "Allow Media Uploads to shaids-assets" ON storage.objects;
DROP POLICY IF EXISTS "Allow Media Delete on shaids-assets" ON storage.objects;
DROP POLICY IF EXISTS "Public Read Assets Bucket" ON storage.objects;
DROP POLICY IF EXISTS "Public Insert Assets Bucket" ON storage.objects;
DROP POLICY IF EXISTS "Public Update Assets Bucket" ON storage.objects;
DROP POLICY IF EXISTS "Public Delete Assets Bucket" ON storage.objects;
DROP POLICY IF EXISTS "Auth Insert Assets Bucket" ON storage.objects;
DROP POLICY IF EXISTS "Auth Update Assets Bucket" ON storage.objects;
DROP POLICY IF EXISTS "Auth Delete Assets Bucket" ON storage.objects;

CREATE POLICY "Public Read Assets Bucket" ON storage.objects FOR SELECT USING (bucket_id = 'shaids-assets');
CREATE POLICY "Auth Insert Assets Bucket" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'shaids-assets' AND auth.role() = 'authenticated');
CREATE POLICY "Auth Update Assets Bucket" ON storage.objects FOR UPDATE USING (bucket_id = 'shaids-assets' AND auth.role() = 'authenticated');
CREATE POLICY "Auth Delete Assets Bucket" ON storage.objects FOR DELETE USING (bucket_id = 'shaids-assets' AND auth.role() = 'authenticated');

-- ==========================================================
-- SEED INITIAL CONFIG & FEST GALLERY KEYS
-- ==========================================================

INSERT INTO public.home_config (id, hero_headline, hero_subtitle, announcement_text, about_text, stat_members, stat_events, stat_workshops)
VALUES (
    'default',
    'Empowering Tomorrow with AI & Data Science',
    'Department of Artificial Intelligence & Data Science Student Council',
    '🚀 Tech Symposium 2026 Registration Open Now!',
    'SHAIDS (Student Association of Artificial Intelligence & Data Science) is dedicated to fostering innovation, technical growth, and collaborative learning.',
    '250+',
    '18+',
    '12+'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.fest_galleries (id, gallery) VALUES
('vectors', ARRAY[]::TEXT[]),
('kurukshetra', ARRAY[]::TEXT[]),
('rhythms', ARRAY[]::TEXT[])
ON CONFLICT (id) DO NOTHING;

-- ==========================================================
-- ONE-TIME ADMIN INVITES (SERVER SERVICE-ROLE ONLY)
-- RLS enabled with zero public policies so client keys cannot list tokens.
-- ==========================================================

CREATE TABLE IF NOT EXISTS public.admin_invites (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    token_hash TEXT UNIQUE NOT NULL,
    invited_email TEXT NOT NULL,
    invited_name TEXT,
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_by_email TEXT,
    expires_at TIMESTAMPTZ NOT NULL,
    used_at TIMESTAMPTZ,
    consumed_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.admin_invites ENABLE ROW LEVEL SECURITY;
