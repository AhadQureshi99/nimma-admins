-- ================================================
-- Add Shipping Tracking Number to Orders
-- Run this in Supabase SQL Editor
-- ================================================

-- Step 1: Add tracking_number column to orders table
ALTER TABLE orders ADD COLUMN IF NOT EXISTS tracking_number VARCHAR(50) UNIQUE;

-- Step 2: Backfill existing orders with unique tracking numbers
-- Uses 'NMA-' prefix + random 12-char alphanumeric string
UPDATE orders
SET tracking_number = 'NMA-' || UPPER(SUBSTR(MD5(RANDOM()::TEXT || id::TEXT), 1, 4)) || '-' || UPPER(SUBSTR(MD5(RANDOM()::TEXT || NOW()::TEXT), 1, 6))
WHERE tracking_number IS NULL;

-- Step 3: Verify
SELECT id, order_id, tracking_number FROM orders ORDER BY created_at DESC;
