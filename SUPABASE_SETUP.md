# NIIMA Admin Panel - Supabase Integration

## Setup Instructions

### 1. Get Your Supabase Keys

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Open your project: `czshkqmfowvjncnhdmfy`
3. Go to **Settings** > **API**
4. Copy the `anon` (public) key

### 2. Update Supabase Configuration

Open `src/lib/supabase.js` and replace `YOUR_SUPABASE_ANON_KEY` with your actual anon key:

```javascript
const supabaseAnonKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...your-full-key-here";
```

### 3. Create Database Tables

1. Go to Supabase Dashboard > **SQL Editor**
2. Copy the contents of `supabase-tables.sql`
3. Paste and run the SQL to create all tables with default data

### 4. Create Storage Buckets

Go to Supabase Dashboard > **Storage** and create these buckets:

| Bucket Name | Public |
| ----------- | ------ |
| images      | Yes    |
| videos      | Yes    |
| thumbnails  | Yes    |
| products    | Yes    |
| articles    | Yes    |
| profiles    | Yes    |

For each bucket:

1. Click "New bucket"
2. Enter the name
3. Toggle "Public bucket" ON
4. Click "Create bucket"

### 5. Run the Application

```bash
npm install
npm run dev
```

## Database Schema Overview

### Tables Created

| Table                | Description                                     |
| -------------------- | ----------------------------------------------- |
| `admin_users`        | Admin user accounts and profiles                |
| `cycle_phases`       | Menstrual cycle phases for fitness              |
| `exercise_types`     | Exercise categories (Warm-up, Upper Body, etc.) |
| `exercises`          | Individual exercises with videos                |
| `phase_exercises`    | Junction table linking phases to exercises      |
| `fitness_settings`   | Settings for fitness page content               |
| `nutrition_phases`   | Menstrual cycle phases for nutrition            |
| `regions`            | Geographic regions for food recommendations     |
| `food_groups`        | Food group categories                           |
| `key_foods`          | Specific foods for each group                   |
| `nutrition_settings` | Settings for nutrition page content             |
| `article_categories` | Categories for wellness articles                |
| `articles`           | Wellness articles/blog posts                    |
| `product_categories` | Product categories                              |
| `products`           | Store products                                  |
| `product_media`      | Product images                                  |
| `customers`          | Customer information                            |
| `orders`             | Customer orders                                 |
| `subscription_plans` | Available subscription plans                    |
| `subscribers`        | Active subscribers                              |
| `daily_stats`        | Analytics data                                  |

## API Services

All database operations are handled through service files in `src/services/`:

- `fitnessService.js` - Cycle phases, exercises, fitness settings
- `nutritionService.js` - Nutrition phases, regions, food groups
- `articleService.js` - Articles and categories
- `productService.js` - Products and categories
- `orderService.js` - Orders and customers
- `subscriptionService.js` - Subscription plans and subscribers
- `authService.js` - Admin authentication
- `dashboardService.js` - Analytics and dashboard data

## Usage Examples

### Fetching Data

```javascript
import { getCyclePhases } from "../services/fitnessService";

const phases = await getCyclePhases();
```

### Creating Data

```javascript
import { createExercise } from "../services/fitnessService";

const exercise = await createExercise(
  {
    name: "Squats",
    duration: "0:30",
    exercise_type_id: "uuid-here",
  },
  thumbnailFile,
  videoFile,
);
```

### Updating Data

```javascript
import { updateCyclePhase } from "../services/fitnessService";

await updateCyclePhase(phaseId, {
  name: "Updated Phase Name",
  description: "New description",
});
```

## Creating a Default Admin User

Run this SQL in Supabase SQL Editor:

```sql
INSERT INTO admin_users (email, password_hash, name, role)
VALUES ('admin@niima.com', 'admin123', 'Admin User', 'Admin');
```

Then you can login with:

- Email: admin@niima.com
- Password: admin123

**Note:** For production, implement proper password hashing using bcrypt.

## Environment Variables (Optional)

For better security, create a `.env` file:

```env
VITE_SUPABASE_URL=https://czshkqmfowvjncnhdmfy.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

Then update `src/lib/supabase.js`:

```javascript
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
```
