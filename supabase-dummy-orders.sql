-- ================================================
-- NIIMA ADMIN - DUMMY ORDERS DATA
-- Run this in Supabase SQL Editor to add test orders
-- ================================================

-- STEP 0: Delete existing dummy orders to start fresh
DELETE FROM orders WHERE order_id LIKE 'ORD-%';

-- STEP 1: Insert dummy customers first
INSERT INTO customers (customer_id, name, email, phone) VALUES
  ('CART0001', 'Emma Johnson', 'emma.johnson@email.com', '+1-555-0101'),
  ('CART0002', 'Sarah Williams', 'sarah.williams@email.com', '+1-555-0102'),
  ('CART0003', 'Lisa Brown', 'lisa.brown@email.com', '+1-555-0103'),
  ('CART0004', 'Amy Davis', 'amy.davis@email.com', '+1-555-0104'),
  ('CART0005', 'Rachel Miller', 'rachel.miller@email.com', '+1-555-0105')
ON CONFLICT (customer_id) DO NOTHING;

-- STEP 2: Insert dummy orders
-- These orders link to existing products and customers
-- Replace the product_id with an actual product UUID from your products table

-- First, let's create orders using actual product IDs from your database
DO $$
DECLARE
    product_record RECORD;
    customer_record RECORD;
    order_statuses TEXT[] := ARRAY['In Process', 'Shipped', 'Delivered', 'Cancelled'];
    order_count INTEGER := 1;
    days_ago INTEGER;
BEGIN
    -- Get ALL products to use
    FOR product_record IN (SELECT id, name, price FROM products) LOOP
        -- Get customers
        FOR customer_record IN (SELECT id, name FROM customers ORDER BY customer_id LIMIT 5) LOOP
            -- Keep days_ago within current month (0 to 4 days back)
            days_ago := (order_count - 1) % 5;
            
            -- Insert order with current timestamps
            INSERT INTO orders (
                order_id,
                customer_id,
                product_id,
                product_name,
                price,
                status,
                order_date,
                created_at
            ) VALUES (
                'ORD-' || LPAD(order_count::TEXT, 4, '0'),
                customer_record.id,
                product_record.id,
                product_record.name,
                COALESCE(product_record.price, 99.99),
                order_statuses[((order_count - 1) % 4) + 1],
                NOW() - (days_ago * interval '1 day'),
                NOW() - (days_ago * interval '1 day')
            );
            
            order_count := order_count + 1;
        END LOOP;
    END LOOP;
    
    RAISE NOTICE 'Created % orders', order_count - 1;
END $$;

-- STEP 3: Update daily_stats with order data for dashboard charts
INSERT INTO daily_stats (date, total_sales, total_orders, new_customers) VALUES
  (CURRENT_DATE - 6, 250.00, 5, 2),
  (CURRENT_DATE - 5, 180.00, 3, 1),
  (CURRENT_DATE - 4, 320.00, 6, 3),
  (CURRENT_DATE - 3, 150.00, 2, 0),
  (CURRENT_DATE - 2, 420.00, 8, 4),
  (CURRENT_DATE - 1, 280.00, 5, 2),
  (CURRENT_DATE, 350.00, 7, 3)
ON CONFLICT (date) DO UPDATE SET
  total_sales = EXCLUDED.total_sales,
  total_orders = EXCLUDED.total_orders,
  new_customers = EXCLUDED.new_customers;

-- STEP 4: Update the products table with total_orders count
UPDATE products
SET total_orders = (
    SELECT COUNT(*) FROM orders WHERE orders.product_id = products.id
);

-- Verify the data
SELECT 'Customers' as table_name, COUNT(*) as count FROM customers
UNION ALL
SELECT 'Orders', COUNT(*) FROM orders
UNION ALL
SELECT 'Daily Stats', COUNT(*) FROM daily_stats;

-- Show the orders created with their details
SELECT 
  order_id, 
  product_name, 
  price, 
  status, 
  order_date::date as order_date
FROM orders 
ORDER BY order_date DESC 
LIMIT 10;
