-- Create custom types
CREATE TYPE role_type AS ENUM ('SWE', 'Data', 'PM', 'Design', 'Other');
CREATE TYPE contact_method AS ENUM ('email', 'phone');

-- Create profiles_students table
CREATE TABLE profiles_students (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    name TEXT NOT NULL,
    program TEXT NOT NULL,
    department TEXT NOT NULL,
    grad_year INTEGER NOT NULL,
    semester INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create profiles_alumni table
CREATE TABLE profiles_alumni (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    name TEXT NOT NULL,
    company TEXT NOT NULL,
    contact_email TEXT,
    contact_phone TEXT,
    linkedin_url TEXT,
    can_refer BOOLEAN DEFAULT TRUE,
    is_active BOOLEAN DEFAULT TRUE,
    grad_year INTEGER,
    last_confirmed_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create contact_reveals table
CREATE TABLE contact_reveals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES profiles_students(id) ON DELETE CASCADE,
    alumni_id UUID NOT NULL REFERENCES profiles_alumni(id) ON DELETE CASCADE,
    revealed_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create reports table
CREATE TABLE reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    alumni_id UUID NOT NULL REFERENCES profiles_alumni(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES profiles_students(id) ON DELETE CASCADE,
    reason TEXT NOT NULL,
    note TEXT,
    reviewed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE profiles_students ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles_alumni ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_reveals ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

-- profiles_students policies
CREATE POLICY "Students can read own profile" ON profiles_students FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Students can insert own profile" ON profiles_students FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Students can update own profile" ON profiles_students FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Alumni can read student profiles for reports" ON profiles_students FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles_alumni WHERE profiles_alumni.user_id = auth.uid())
); -- needed if alumni ever interact, but mostly students reading alumni.

-- profiles_alumni policies
CREATE POLICY "Alumni can read own profile" ON profiles_alumni FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Alumni can insert own profile" ON profiles_alumni FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Alumni can update own profile" ON profiles_alumni FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Students can read active alumni profiles" ON profiles_alumni FOR SELECT USING (
    is_active = true AND 
    EXISTS (SELECT 1 FROM profiles_students WHERE profiles_students.user_id = auth.uid())
);

-- contact_reveals policies
CREATE POLICY "Students can read own reveals" ON contact_reveals FOR SELECT USING (
    student_id IN (SELECT id FROM profiles_students WHERE user_id = auth.uid())
);
CREATE POLICY "Students can insert own reveals" ON contact_reveals FOR INSERT WITH CHECK (
    student_id IN (SELECT id FROM profiles_students WHERE user_id = auth.uid())
);

-- reports policies
CREATE POLICY "Students can insert reports" ON reports FOR INSERT WITH CHECK (
    student_id IN (SELECT id FROM profiles_students WHERE user_id = auth.uid())
);

-- Admin Bypass
-- (Usually managed with service_role key for admin APIs, so no explicit policy needed here, 
-- but you can add admin policies if you want to use the client side for admin actions).

-- Postgres Trigger for student email restriction
-- NOTE: Since Alumni also use OAuth without domain restriction, we cannot blindly block all non-NITW emails.
-- We must rely on `user_type` passed during signInWithOAuth metadata, OR handle domain check at the application level.
-- PRD specifies a DB trigger. We assume `user_type = 'student'` is passed in `options.data`.
CREATE OR REPLACE FUNCTION restrict_student_email_signup()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    IF NEW.raw_user_meta_data->>'user_type' = 'student' THEN
        IF NEW.email NOT LIKE '%@student.nitw.ac.in' THEN
            RAISE EXCEPTION 'Please use your NITW student email to sign in.';
        END IF;
    END IF;
    
    RETURN NEW;
END;
$$;

-- Note: Supabase triggers are set up slightly differently in the UI or via migrations, 
-- but this is the core function.
-- DROP TRIGGER IF EXISTS restrict_student_email_trigger ON auth.users;
-- CREATE TRIGGER restrict_student_email_trigger
-- BEFORE INSERT ON auth.users
-- FOR EACH ROW
-- EXECUTE FUNCTION restrict_student_email_signup();
