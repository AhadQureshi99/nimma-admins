-- ================================================
-- NIIMA ADMIN PANEL - SUPABASE SQL TABLES
-- Run this in Supabase SQL Editor
-- ================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ================================================
-- 1. ADMIN USERS TABLE
-- ================================================
CREATE TABLE admin_users (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'Admin',
  region VARCHAR(255),
  address TEXT,
  contact VARCHAR(50),
  profile_image TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ================================================
-- 2. CYCLE FITNESS TABLES
-- ================================================

-- Cycle Phases (Menstrual, Follicular, Ovulatory, Luteal)
CREATE TABLE cycle_phases (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  image TEXT,
  description TEXT,
  focus TEXT,
  focus_description TEXT,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Exercise Types (Warm-up, Upper Body, Lower Body, Full Body, Recovery)
CREATE TABLE exercise_types (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Exercises
CREATE TABLE exercises (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  exercise_type_id UUID REFERENCES exercise_types(id) ON DELETE SET NULL,
  name VARCHAR(255) NOT NULL,
  duration VARCHAR(20),
  equipment VARCHAR(255),
  thumbnail TEXT,
  video_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Phase Exercises Junction Table (Many-to-Many)
CREATE TABLE phase_exercises (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  phase_id UUID REFERENCES cycle_phases(id) ON DELETE CASCADE,
  exercise_id UUID REFERENCES exercises(id) ON DELETE CASCADE,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(phase_id, exercise_id)
);

-- Fitness Page Settings
CREATE TABLE fitness_settings (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  key VARCHAR(100) UNIQUE NOT NULL,
  value TEXT,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ================================================
-- 3. NUTRITION TABLES
-- ================================================

-- Nutrition Phases
CREATE TABLE nutrition_phases (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  image TEXT,
  description TEXT,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Regions
CREATE TABLE regions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  image TEXT,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Food Groups
CREATE TABLE food_groups (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  phase_id UUID REFERENCES nutrition_phases(id) ON DELETE CASCADE,
  region_id UUID REFERENCES regions(id) ON DELETE CASCADE,
  icon VARCHAR(10),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Key Foods
CREATE TABLE key_foods (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  food_group_id UUID REFERENCES food_groups(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  items TEXT,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Nutrition Settings
CREATE TABLE nutrition_settings (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  key VARCHAR(100) UNIQUE NOT NULL,
  value TEXT,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ================================================
-- 4. CYCLE WELLNESS / ARTICLES TABLES
-- ================================================

-- Article Categories
CREATE TABLE article_categories (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  color VARCHAR(20) DEFAULT 'gray',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Articles
CREATE TABLE articles (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  category_id UUID REFERENCES article_categories(id) ON DELETE SET NULL,
  title VARCHAR(255) NOT NULL,
  excerpt TEXT,
  content TEXT,
  thumbnail TEXT,
  article_image TEXT,
  is_draft BOOLEAN DEFAULT false,
  published_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ================================================
-- 5. PRODUCTS TABLES
-- ================================================

-- Product Categories
CREATE TABLE product_categories (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Products
CREATE TABLE products (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  product_id VARCHAR(50) UNIQUE,
  name VARCHAR(255) NOT NULL,
  subtitle VARCHAR(255),
  description TEXT,
  price DECIMAL(10, 2) NOT NULL DEFAULT 0,
  discount DECIMAL(5, 2) DEFAULT 0,
  tax DECIMAL(5, 2) DEFAULT 0,
  delivery_charge DECIMAL(10, 2) DEFAULT 0,
  weight DECIMAL(10, 2),
  category_id UUID REFERENCES product_categories(id) ON DELETE SET NULL,
  stock_status VARCHAR(100),
  band_size VARCHAR(20),
  cup_size VARCHAR(20),
  size VARCHAR(50),
  color VARCHAR(50),
  total_orders INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Product Media
CREATE TABLE product_media (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  name VARCHAR(255),
  size VARCHAR(50),
  url TEXT NOT NULL,
  is_primary BOOLEAN DEFAULT false,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ================================================
-- 6. ORDERS TABLES
-- ================================================

-- Customers
CREATE TABLE customers (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  customer_id VARCHAR(50) UNIQUE,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(50),
  profile_image TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Orders
CREATE TABLE orders (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  order_id VARCHAR(50) UNIQUE,
  tracking_number VARCHAR(50) UNIQUE,
  customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  product_name VARCHAR(255),
  price DECIMAL(10, 2) NOT NULL,
  status VARCHAR(50) DEFAULT 'In Process',
  order_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ================================================
-- 7. SUBSCRIPTIONS TABLES
-- ================================================

-- Subscription Plans
CREATE TABLE subscription_plans (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  duration_months INTEGER DEFAULT 12,
  features JSONB,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Subscribers
CREATE TABLE subscribers (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
  plan_id UUID REFERENCES subscription_plans(id) ON DELETE SET NULL,
  platform VARCHAR(50),
  lifetime_value DECIMAL(10, 2) DEFAULT 0,
  start_date DATE,
  next_billing_date DATE,
  status VARCHAR(50) DEFAULT 'Active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ================================================
-- 8. DASHBOARD ANALYTICS TABLES
-- ================================================

-- Daily Stats
CREATE TABLE daily_stats (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  date DATE UNIQUE NOT NULL,
  total_sales DECIMAL(12, 2) DEFAULT 0,
  total_orders INTEGER DEFAULT 0,
  new_customers INTEGER DEFAULT 0,
  returning_customers INTEGER DEFAULT 0,
  active_subscriptions INTEGER DEFAULT 0,
  revenue_ios DECIMAL(12, 2) DEFAULT 0,
  revenue_android DECIMAL(12, 2) DEFAULT 0,
  revenue_web DECIMAL(12, 2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ================================================
-- INSERT DEFAULT DATA
-- ================================================

-- Insert default exercise types
INSERT INTO exercise_types (name, sort_order) VALUES
  ('Warm-up', 1),
  ('Upper Body', 2),
  ('Lower Body', 3),
  ('Full Body', 4),
  ('Recovery', 5);

-- Insert default cycle phases for fitness
INSERT INTO cycle_phases (name, description, focus, focus_description, sort_order) VALUES
  ('Menstrual', 'Gentle movement, mobility and relief', 'Low oestrogen and progesterone as the body sheds the uterine lining.', 'Gentle movement, stretch and release.\nDuring your menstrual phase, energy levels are lower as your body focuses on renewal. Prioritize rest, mobility and gentle activation. These exercises are designed to support circulation, relieve cramps and maintain light movement without strain.', 1),
  ('Follicular', 'Progressive strength & Stability', 'Rising oestrogen boosts energy and endurance.', 'Progressive strength and stability training.\nAs oestrogen rises, your energy increases. This is a great time for building strength and trying new exercises.', 2),
  ('Ovulatory', 'Energy peak, power & conditioning', 'Peak oestrogen and testosterone for maximum performance.', 'High intensity and power workouts.\nYour energy is at its peak during ovulation. Take advantage with high-intensity training and challenging workouts.', 3),
  ('Luteal', 'Slower pace, controlled mobility, balance work', 'Progesterone rises, energy may fluctuate.', 'Controlled movements and balance work.\nAs progesterone rises, focus on controlled, steady movements and maintaining your fitness without overexertion.', 4);

-- Insert default nutrition phases
INSERT INTO nutrition_phases (name, description, sort_order) VALUES
  ('Menstrual', 'Low oestrogen and progesterone as the body sheds the uterine lining.', 1),
  ('Follicular', 'Oestrogen rises, energy builds and the body shifts into repair and growth.', 2),
  ('Ovulatory', 'Oestrogen peaks, metabolism increases and the body reaches its highest clarity and energy.', 3),
  ('Luteal', 'Progesterone rises, appetite increases and PMS symptoms may appear before the next period.', 4);

-- Insert default regions
INSERT INTO regions (name, sort_order) VALUES
  ('East and South Africa', 1),
  ('West Africa', 2),
  ('North Africa', 3),
  ('South Asia', 4),
  ('East Asia', 5),
  ('Middle East', 6),
  ('Europe', 7),
  ('North America', 8),
  ('South America', 9),
  ('Latin America', 10),
  ('Oceania', 11);

-- Insert default article categories
INSERT INTO article_categories (name, color) VALUES
  ('Sleep', 'green'),
  ('Lifestyle', 'blue'),
  ('Stress', 'red'),
  ('Nutrition', 'orange');

-- Insert default product categories
INSERT INTO product_categories (name) VALUES
  ('Undergarments'),
  ('Cosmetics'),
  ('Supplements'),
  ('Fitness Equipment');

-- Insert default fitness settings
INSERT INTO fitness_settings (key, value) VALUES
  ('exercise_intro', 'Your menstrual hormones influence energy, mobility, and exercise intensity. NIIMA''s workouts are designed to match each phase, helping you move safely, reduce cramps and improve comfort and stamina without overtraining.'),
  ('disclaimer', '');

-- Insert default nutrition settings
INSERT INTO nutrition_settings (key, value) VALUES
  ('title', 'Eating with Your Cycle'),
  ('description', 'Hormones influence digestion, cravings, inflammation and nutrient needs throughout your menstrual cycle. NIIMA''s nutrition guidance helps you choose foods that match each phase-supporting comfort, energy, recovery and hormone balance.');

-- Insert default subscription plans
INSERT INTO subscription_plans (name, price, duration_months) VALUES
  ('Yearly', 39.99, 12),
  ('Quarterly', 11.99, 3);

-- ================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ================================================

-- Enable RLS on all tables
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE cycle_phases ENABLE ROW LEVEL SECURITY;
ALTER TABLE exercise_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE phase_exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE fitness_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE nutrition_phases ENABLE ROW LEVEL SECURITY;
ALTER TABLE regions ENABLE ROW LEVEL SECURITY;
ALTER TABLE food_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE key_foods ENABLE ROW LEVEL SECURITY;
ALTER TABLE nutrition_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE article_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_stats ENABLE ROW LEVEL SECURITY;

-- Create policies for public read access (adjust as needed for your security requirements)
-- For admin panel, we allow full access for authenticated users

CREATE POLICY "Allow all for admin_users" ON admin_users FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for cycle_phases" ON cycle_phases FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for exercise_types" ON exercise_types FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for exercises" ON exercises FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for phase_exercises" ON phase_exercises FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for fitness_settings" ON fitness_settings FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for nutrition_phases" ON nutrition_phases FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for regions" ON regions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for food_groups" ON food_groups FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for key_foods" ON key_foods FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for nutrition_settings" ON nutrition_settings FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for article_categories" ON article_categories FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for articles" ON articles FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for product_categories" ON product_categories FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for products" ON products FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for product_media" ON product_media FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for customers" ON customers FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for orders" ON orders FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for subscription_plans" ON subscription_plans FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for subscribers" ON subscribers FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for daily_stats" ON daily_stats FOR ALL USING (true) WITH CHECK (true);

-- ================================================
-- CREATE STORAGE BUCKETS (Run in Supabase Dashboard)
-- ================================================
-- Go to Storage > Create new bucket
-- Create these buckets:
-- 1. 'images' - for general images
-- 2. 'videos' - for exercise videos
-- 3. 'thumbnails' - for thumbnails
-- 4. 'products' - for product images
-- 5. 'articles' - for article images
-- 6. 'profiles' - for profile images

-- Make buckets public (or set policies as needed)
