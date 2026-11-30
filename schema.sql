-- ========================================================================
-- CampusFind: Smart Lost and Found Management System
-- CampusFind database schema
-- Database Architecture: PostgreSQL on Supabase Cloud
-- Includes: Profiles, Items, Claims, Notifications, and access policies
-- ========================================================================

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES TABLE (Linked with Supabase Auth or Member identifiers)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    roll_number TEXT,
    phone TEXT,
    department TEXT DEFAULT 'Computer Science & Engineering',
    role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'staff', 'admin')),
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 2. ITEMS TABLE (Lost and Found Records)
CREATE TABLE IF NOT EXISTS public.items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    reporter_name TEXT NOT NULL,
    reporter_email TEXT NOT NULL,
    reporter_phone TEXT,
    item_type TEXT NOT NULL CHECK (item_type IN ('lost', 'found')),
    title TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN (
        'Electronics & Gadgets',
        'ID Cards & Documents',
        'Keys & Keychains',
        'Wallets & Purses',
        'Bags & Backpacks',
        'Books & Stationery',
        'Clothing & Wearables',
        'Sports Equipment',
        'Eyewear & Accessories',
        'Other Campus Belongings'
    )),
    brand TEXT,
    primary_color TEXT,
    campus_location TEXT NOT NULL,
    specific_spot TEXT,
    date_incident DATE NOT NULL,
    time_incident TIME,
    description TEXT NOT NULL,
    unique_identifiers TEXT,
    image_url TEXT,
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'claim_pending', 'resolved', 'closed')),
    matched_item_id UUID REFERENCES public.items(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 3. CLAIMS TABLE (Ownership Claim and Verification Submissions)
CREATE TABLE IF NOT EXISTS public.claims (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    item_id UUID NOT NULL REFERENCES public.items(id) ON DELETE CASCADE,
    claimant_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    claimant_name TEXT NOT NULL,
    claimant_email TEXT NOT NULL,
    claimant_phone TEXT NOT NULL,
    claimant_roll_number TEXT,
    proof_description TEXT NOT NULL,
    secret_identifiers TEXT NOT NULL,
    supporting_document_url TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'under_review', 'approved', 'rejected')),
    admin_remarks TEXT,
    verified_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    resolved_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 4. NOTIFICATIONS TABLE
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    user_email TEXT NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'match' CHECK (type IN ('match', 'claim', 'system', 'status_update')),
    related_item_id UUID REFERENCES public.items(id) ON DELETE SET NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.claims ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Profiles: Public can read basic profile info, user can update their own
CREATE POLICY "Public read profiles" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);

-- Items: Anyone can read items (public lost and found board)
CREATE POLICY "Public read items" ON public.items FOR SELECT USING (true);
-- Authenticated users or valid reporters can insert items
CREATE POLICY "Authenticated users can insert items" ON public.items FOR INSERT WITH CHECK (true);
-- Item owners or admins can update their items
CREATE POLICY "Reporters or admins can update items" ON public.items FOR UPDATE USING (
    auth.uid() = user_id OR 
    EXISTS (SELECT 1 FROM public.profiles WHERE profiles.user_id = auth.uid() AND profiles.role = 'admin')
);

-- Claims: Anyone can insert a claim for verification
CREATE POLICY "Public can insert claims" ON public.claims FOR INSERT WITH CHECK (true);
-- Claims viewable by claimant, item reporter, or admin
CREATE POLICY "Claims visibility" ON public.claims FOR SELECT USING (
    auth.uid() = claimant_id OR 
    EXISTS (SELECT 1 FROM public.items WHERE items.id = claims.item_id AND items.user_id = auth.uid()) OR
    EXISTS (SELECT 1 FROM public.profiles WHERE profiles.user_id = auth.uid() AND profiles.role = 'admin')
);
-- Only admin or item owner can update claim status
CREATE POLICY "Admin or owner update claim" ON public.claims FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE profiles.user_id = auth.uid() AND profiles.role = 'admin') OR
    EXISTS (SELECT 1 FROM public.items WHERE items.id = claims.item_id AND items.user_id = auth.uid())
);

-- Notifications: Users see only their own notifications
CREATE POLICY "Users see own notifications" ON public.notifications FOR SELECT USING (
    auth.uid() = user_id OR user_email = current_setting('request.jwt.claim.email', true)
);


-- ========================================================================
-- SAMPLE INITIAL SEED DATA (Sample Community Scenarios)
-- ========================================================================

-- Insert Sample Profiles
INSERT INTO public.profiles (id, email, full_name, roll_number, phone, department, role)
VALUES 
('11111111-1111-1111-1111-111111111111', 'admin@example.com', 'Campus Staff', 'EMP-9021', '+91 9876543210', 'Campus staff', 'admin'),
('22222222-2222-2222-2222-222222222222', 'rahul.kumar@example.com', 'Rahul Kumar', '12104921', '+91 9812345678', 'Computer Science & Engineering', 'student'),
('33333333-3333-3333-3333-333333333333', 'ananya.verma@example.com', 'Ananya Verma', '12215890', '+91 9823456789', 'Electronics & Communication', 'student'),
('44444444-4444-4444-4444-444444444444', 'gurpreet.singh@example.com', 'Gurpreet Singh (Librarian)', 'EMP-4412', '+91 9834567890', 'Central University Library', 'staff')
ON CONFLICT (email) DO NOTHING;

-- Insert Seed Items
INSERT INTO public.items (
    id, user_id, reporter_name, reporter_email, reporter_phone, item_type, title, category,
    brand, primary_color, campus_location, specific_spot, date_incident, time_incident,
    description, unique_identifiers, status
)
VALUES
(
    'a1111111-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    '22222222-2222-2222-2222-222222222222',
    'Rahul Kumar',
    'rahul.kumar@example.com',
    '+91 9812345678',
    'lost',
    'HP Pavilion Laptop 15-inch Silver',
    'Electronics & Gadgets',
    'HP',
    'Silver',
    'Block 34 (Computer Labs)',
    '3rd Floor Lab 304, Corner Desk near projector',
    CURRENT_DATE - INTERVAL '2 days',
    '14:30:00',
    'Silver HP Pavilion laptop with Intel Core i7 sticker and a GitHub Octocat sticker on the back lid. Left near power socket.',
    'Serial ending in 4921X, GitHub sticker, scratch near right hinge',
    'open'
),
(
    'b2222222-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    '44444444-4444-4444-4444-444444444444',
    'Gurpreet Singh (Staff)',
    'gurpreet.singh@example.com',
    '+91 9834567890',
    'found',
    'HP Silver Laptop Found near Block 33/34 Corridor',
    'Electronics & Gadgets',
    'HP',
    'Silver',
    'Block 34 (Computer Labs)',
    'Found on the student study bench between Block 33 and 34',
    CURRENT_DATE - INTERVAL '1 day',
    '17:15:00',
    'Silver HP laptop with multiple tech stickers including Octocat. Kept safely at central security desk.',
    'Black charging cable attached, Octocat sticker present',
    'open'
),
(
    'a2222222-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    '33333333-3333-3333-3333-333333333333',
    'Ananya Verma',
    'ananya.verma@example.com',
    '+91 9823456789',
    'lost',
    'Blue Campus Student ID Card and Lanyard',
    'ID Cards & Documents',
    'Campus',
    'Blue',
    'Central Library',
    'Reference section, 2nd floor reading table 12',
    CURRENT_DATE - INTERVAL '3 days',
    '11:00:00',
    'Blue Campus lanyard with student ID card of Ananya Verma, CSE department, 3rd year.',
    'Roll number 12215890 printed clearly, blue lanyard with Campus logo',
    'open'
),
(
    'b3333333-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    '11111111-1111-1111-1111-111111111111',
    'Security Officer Harbhajan',
    'admin@example.com',
    '+91 9876543210',
    'found',
    'Found Student ID Card with Blue Lanyard',
    'ID Cards & Documents',
    'Campus',
    'Blue',
    'Central Library',
    'Handed over at Library Circulation Counter',
    CURRENT_DATE - INTERVAL '3 days',
    '13:00:00',
    'University student smart card found in reading hall with lanyard.',
    'Student card bearing registration number starting 1221',
    'open'
),
(
    'a3333333-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    '22222222-2222-2222-2222-222222222222',
    'Rahul Kumar',
    'rahul.kumar@example.com',
    '+91 9812345678',
    'lost',
    'Noise ColorFit Pro 4 Smartwatch Black',
    'Clothing & Wearables',
    'Noise',
    'Black',
    'UniMall',
    'Near Food Court 2nd floor tables',
    CURRENT_DATE - INTERVAL '4 days',
    '19:45:00',
    'Black smartwatch with magnetic silicone strap and small scratch on top left bezel.',
    'Screen protector slightly peeled at corner',
    'open'
),
(
    'b4444444-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    '33333333-3333-3333-3333-333333333333',
    'Ananya Verma',
    'ananya.verma@example.com',
    '+91 9823456789',
    'found',
    'Casio Scientific Calculator FX-991CW',
    'Books & Stationery',
    'Casio',
    'Black',
    'Block 38 (Academic Block)',
    'Room 208 under the front row bench',
    CURRENT_DATE - INTERVAL '1 day',
    '16:00:00',
    'Casio ClassWiz FX-991CW calculator in good condition with battery intact.',
    'Name initial "P.S." scratched faintly on back battery cover',
    'open'
)
ON CONFLICT (id) DO NOTHING;
