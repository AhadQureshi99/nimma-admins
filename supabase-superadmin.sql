-- ================================================
-- NIIMA ADMIN - SUPERADMIN SETUP
-- Run this in Supabase SQL Editor
-- ================================================

-- STEP 0: Create tables if not exist
-- Article Categories table
CREATE TABLE IF NOT EXISTS article_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL UNIQUE,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Nutrition Settings table
CREATE TABLE IF NOT EXISTS nutrition_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key VARCHAR(100) NOT NULL UNIQUE,
  value TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Regions table (if not exists)
CREATE TABLE IF NOT EXISTS regions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  image TEXT,
  image_url TEXT,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Key Foods table (if not exists)
CREATE TABLE IF NOT EXISTS key_foods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  food_group_id UUID REFERENCES food_groups(id) ON DELETE CASCADE,
  title VARCHAR(255),
  items TEXT,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Food Groups table (if not exists) 
CREATE TABLE IF NOT EXISTS food_groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phase_id UUID,
  region_id UUID,
  icon VARCHAR(50) DEFAULT '🍽️',
  title VARCHAR(255),
  description TEXT,
  image TEXT,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- STEP 0b: Clean up duplicate cycle phases (keep only 4 main phases)
-- Delete the duplicate phases by their specific IDs
DELETE FROM cycle_phases WHERE id IN (
  'e9f911bc-2216-451a-bccb-d492987364c7',  -- Ovulation (duplicate of Ovulatory)
  '04ab7247-11a8-4e52-82a0-1ea51c999511'   -- Luteal (duplicate of Luteal Phase)
);

-- Update sort_order for remaining 4 phases
UPDATE cycle_phases SET sort_order = 1 WHERE name = 'Menstrual';
UPDATE cycle_phases SET sort_order = 2 WHERE name = 'Follicular Phase';
UPDATE cycle_phases SET sort_order = 3 WHERE name = 'Ovulatory';
UPDATE cycle_phases SET sort_order = 4 WHERE name = 'Luteal Phase';

-- Verify only 4 phases remain
SELECT id, name, sort_order FROM cycle_phases ORDER BY sort_order;

-- STEP 1: Add approval_status column to products table if not exists
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS approval_status VARCHAR(20) DEFAULT 'Pending';

-- STEP 2: Create a superadmin user for testing
-- Password is 'superadmin123' (in production, use proper hashing)
INSERT INTO admin_users (
  email, 
  password_hash, 
  name, 
  role,
  region,
  contact
) VALUES (
  'superadmin@niima.com',
  'superadmin123',
  'Super Admin',
  'SuperAdmin',
  'Global',
  '+1-555-0000'
)
ON CONFLICT (email) DO UPDATE SET
  role = 'SuperAdmin',
  name = 'Super Admin';

-- STEP 3: Create a regular admin user for testing (if needed)
INSERT INTO admin_users (
  email, 
  password_hash, 
  name, 
  role,
  region,
  contact
) VALUES (
  'admin@niima.com',
  'admin123',
  'Regular Admin',
  'Admin',
  'North America',
  '+1-555-0001'
)
ON CONFLICT (email) DO NOTHING;

-- STEP 4: Update any existing products to have Pending status if null
UPDATE products 
SET approval_status = 'Pending' 
WHERE approval_status IS NULL;

-- STEP 5: Storage Policies (MUST be done via Supabase Dashboard)
-- ================================================================
-- Go to Supabase Dashboard > Storage > Policies
-- For each bucket (videos, thumbnails, images, articles, products):
-- 
-- 1. Click on the bucket
-- 2. Click "Policies" tab
-- 3. Click "New Policy"
-- 4. Select "For full customization"
-- 5. Create INSERT policy:
--    - Policy name: "Allow public uploads"
--    - Allowed operation: INSERT
--    - Target roles: anon, authenticated
--    - WITH CHECK expression: true
-- 6. Create SELECT policy:
--    - Policy name: "Allow public read"
--    - Allowed operation: SELECT  
--    - Target roles: anon, authenticated
--    - USING expression: true
--
-- OR: Make buckets public in Settings:
-- 1. Click bucket > Settings
-- 2. Toggle "Public bucket" ON
-- ================================================================

-- Verify the admin users
SELECT id, email, name, role FROM admin_users;

-- Verify products approval status
SELECT id, name, approval_status FROM products LIMIT 10;

-- ================================================
-- STEP 6: Set up Regions (matching Figma design)
-- ================================================

-- Delete old regions and insert new ones matching Figma
DELETE FROM regions;

INSERT INTO regions (name, image, sort_order) VALUES
  ('East and South Africa', 'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?w=100&h=100&fit=crop', 1),
  ('West Africa', 'https://images.unsplash.com/photo-1580060839134-75a5edca2e99?w=100&h=100&fit=crop', 2),
  ('North Africa', 'https://images.unsplash.com/photo-1539768942893-daf53e448371?w=100&h=100&fit=crop', 3),
  ('South Asia', 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=100&h=100&fit=crop', 4),
  ('East Asia', 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=100&h=100&fit=crop', 5),
  ('Middle East', 'https://images.unsplash.com/photo-1466442929976-97f336a657be?w=100&h=100&fit=crop', 6),
  ('Europe', 'https://images.unsplash.com/photo-1485081669829-bacb8c7bb1f3?w=100&h=100&fit=crop', 7),
  ('North America', 'https://images.unsplash.com/photo-1534430480872-3498386e7856?w=100&h=100&fit=crop', 8),
  ('South America', 'https://images.unsplash.com/photo-1483729558449-99ef09a8c325?w=100&h=100&fit=crop', 9),
  ('Latin America', 'https://images.unsplash.com/photo-1518105779142-d975f22f1b0a?w=100&h=100&fit=crop', 10),
  ('Oceania', 'https://images.unsplash.com/photo-1523482580672-f109ba8cb9be?w=100&h=100&fit=crop', 11);

-- Verify regions
SELECT id, name, sort_order FROM regions ORDER BY sort_order;

-- ================================================
-- STEP 7: Set up Article Categories
-- ================================================

-- Add sort_order column if it doesn't exist
ALTER TABLE article_categories 
ADD COLUMN IF NOT EXISTS sort_order INT DEFAULT 0;

-- Add unique constraint on name if not exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'article_categories_name_key'
  ) THEN
    ALTER TABLE article_categories ADD CONSTRAINT article_categories_name_key UNIQUE (name);
  END IF;
EXCEPTION WHEN duplicate_object THEN
  NULL;
END $$;

-- Insert categories (ignore if already exist)
INSERT INTO article_categories (name) 
SELECT 'Sleep' WHERE NOT EXISTS (SELECT 1 FROM article_categories WHERE name = 'Sleep');
INSERT INTO article_categories (name) 
SELECT 'Stress' WHERE NOT EXISTS (SELECT 1 FROM article_categories WHERE name = 'Stress');
INSERT INTO article_categories (name) 
SELECT 'Nutrition' WHERE NOT EXISTS (SELECT 1 FROM article_categories WHERE name = 'Nutrition');
INSERT INTO article_categories (name) 
SELECT 'Lifestyle' WHERE NOT EXISTS (SELECT 1 FROM article_categories WHERE name = 'Lifestyle');

-- Verify article categories
SELECT id, name FROM article_categories;
