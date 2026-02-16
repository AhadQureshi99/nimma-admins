-- ================================================
-- NIIMA ADMIN - PRODUCT VARIANTS MIGRATION
-- Run this in Supabase SQL Editor to add missing columns
-- ================================================

-- Add missing product columns for variants and inventory
ALTER TABLE products ADD COLUMN IF NOT EXISTS stock INTEGER DEFAULT 0;
ALTER TABLE products ADD COLUMN IF NOT EXISTS sale_price DECIMAL(10, 2);
ALTER TABLE products ADD COLUMN IF NOT EXISTS sku VARCHAR(100);
ALTER TABLE products ADD COLUMN IF NOT EXISTS absorbency VARCHAR(50);
ALTER TABLE products ADD COLUMN IF NOT EXISTS volume VARCHAR(50);
ALTER TABLE products ADD COLUMN IF NOT EXISTS pack_size VARCHAR(50);

-- Optional: Add comments to document the new columns
COMMENT ON COLUMN products.stock IS 'Stock quantity for inventory management';
COMMENT ON COLUMN products.sale_price IS 'Sale/discounted price of the product';
COMMENT ON COLUMN products.sku IS 'Stock Keeping Unit - unique product identifier';
COMMENT ON COLUMN products.absorbency IS 'Absorbency level for pads & period underwear - free text input (e.g., Light, Medium, Heavy, Overnight)';
COMMENT ON COLUMN products.volume IS 'Volume for feminine wash products - free text input (e.g., 150ml, 200ml, 500ml)';
COMMENT ON COLUMN products.pack_size IS 'Pack size for heating patches & tampons - free text input (e.g., Single, 3-Pack, 5-Pack, 10-Pack)';
