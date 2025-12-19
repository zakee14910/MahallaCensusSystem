-- Simplified Admin-Only Authentication Setup
-- This replaces the previous multi-role auth system

-- 1. Create simple user profiles table (no roles)
CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid references auth.users on delete cascade primary key,
  email text unique not null,
  full_name text,
  created_at timestamp with time zone default now()
);

-- 2. Enable RLS on user_profiles
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- 3. Users can read their own profile
DROP POLICY IF EXISTS "Users can read own profile" ON user_profiles;
CREATE POLICY "Users can read own profile"
  ON user_profiles FOR SELECT
  USING (auth.uid() = id);

-- 4. RLS Policies for households - all authenticated users have full access
DROP POLICY IF EXISTS "Admin full access to households" ON households;
DROP POLICY IF EXISTS "Census officer can insert households" ON households;
DROP POLICY IF EXISTS "Census officer can view today's data" ON households;
DROP POLICY IF EXISTS "Allow all access to households" ON households;

CREATE POLICY "Authenticated users full access to households"
  ON households FOR ALL
  USING (auth.uid() IS NOT NULL);

-- 5. RLS Policies for family_members
DROP POLICY IF EXISTS "Admin full access to family_members" ON family_members;
DROP POLICY IF EXISTS "Census officer can insert family_members" ON family_members;
DROP POLICY IF EXISTS "Census officer can view today's members" ON family_members;
DROP POLICY IF EXISTS "Allow all access to family_members" ON family_members;

CREATE POLICY "Authenticated users full access to family_members"
  ON family_members FOR ALL
  USING (auth.uid() IS NOT NULL);

-- 6. RLS Policies for disaster_events
DROP POLICY IF EXISTS "Admin full access to disaster_events" ON disaster_events;
DROP POLICY IF EXISTS "Census officer read disaster_events" ON disaster_events;
DROP POLICY IF EXISTS "Allow all access to disaster_events" ON disaster_events;

CREATE POLICY "Authenticated users full access to disaster_events"
  ON disaster_events FOR ALL
  USING (auth.uid() IS NOT NULL);

-- 7. RLS Policies for disaster_impacts
DROP POLICY IF EXISTS "Admin full access to disaster_impacts" ON disaster_impacts;
DROP POLICY IF EXISTS "Census officer can update disaster_impacts" ON disaster_impacts;
DROP POLICY IF EXISTS "Census officer can insert disaster_impacts" ON disaster_impacts;
DROP POLICY IF EXISTS "Census officer read disaster_impacts" ON disaster_impacts;
DROP POLICY IF EXISTS "Allow all access to disaster_impacts" ON disaster_impacts;

CREATE POLICY "Authenticated users full access to disaster_impacts"
  ON disaster_impacts FOR ALL
  USING (auth.uid() IS NOT NULL);

-- Note: created_by and submission_date columns are kept for record-keeping but not used for access control

-- To create admin users:
-- 1. Go to Supabase Dashboard -> Authentication -> Users
-- 2. Click "Add User" and create with email/password
-- 3. Optionally add to user_profiles:
-- INSERT INTO user_profiles (id, email, full_name)
-- VALUES ('user-uuid-from-auth', 'admin@mosque.com', 'Admin Name');
