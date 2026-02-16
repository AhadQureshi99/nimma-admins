-- ================================================
-- Fix Regions to Match Figma Design
-- Run this in Supabase SQL Editor
-- ================================================

-- First, check for any food_groups that reference regions
-- (We need to handle foreign key constraints)

-- Option 1: If you want to keep existing food_groups data
-- Update food_groups to remove region references before deleting regions
-- UPDATE food_groups SET region_id = NULL;

-- Option 2: Delete all food_groups and key_foods (fresh start)
-- Uncomment if you want to start fresh:
-- DELETE FROM key_foods;
-- DELETE FROM food_groups;

-- Delete old regions
DELETE FROM regions;

-- Insert new regions matching updated design
INSERT INTO regions (name, image, sort_order) VALUES
  ('East and South Africa', 'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?w=100&h=100&fit=crop', 1),
  ('West Africa', 'https://images.unsplash.com/photo-1580060839134-75a5edca2e99?w=100&h=100&fit=crop', 2),
  ('Central Africa', 'https://images.unsplash.com/photo-1539768942893-daf53e448371?w=100&h=100&fit=crop', 3),
  ('Middle East and North Africa', 'https://images.unsplash.com/photo-1466442929976-97f336a657be?w=100&h=100&fit=crop', 4),
  ('South Asia', 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=100&h=100&fit=crop', 5),
  ('East Asia', 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=100&h=100&fit=crop', 6),
  ('Europe', 'https://images.unsplash.com/photo-1485081669829-bacb8c7bb1f3?w=100&h=100&fit=crop', 7),
  ('North America', 'https://images.unsplash.com/photo-1534430480872-3498386e7856?w=100&h=100&fit=crop', 8),
  ('Latin America and Caribbean', 'https://images.unsplash.com/photo-1518105779142-d975f22f1b0a?w=100&h=100&fit=crop', 9),
  ('Oceania', 'https://images.unsplash.com/photo-1523482580672-f109ba8cb9be?w=100&h=100&fit=crop', 10);

-- Verify the regions were inserted correctly
SELECT id, name, sort_order FROM regions ORDER BY sort_order;
