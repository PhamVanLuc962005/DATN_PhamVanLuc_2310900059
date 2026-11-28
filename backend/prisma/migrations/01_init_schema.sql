-- ==============================================================================
-- POSTGRESQL INITIAL SCHEMA DDL SCRIPT FOR MỘC VIÊN (DATN_PhamVanLuc)
-- ==============================================================================

-- 1. ENUMS
CREATE TYPE "Role" AS ENUM ('CUSTOMER', 'ADMIN');
CREATE TYPE "LightRequirement" AS ENUM ('LOW_LIGHT', 'PARTIAL_SHADE', 'BRIGHT_INDIRECT', 'DIRECT_SUN');
CREATE TYPE "WaterNeed" AS ENUM ('LOW', 'MEDIUM', 'HIGH');
CREATE TYPE "PlacementSpace" AS ENUM ('DESK', 'LIVING_ROOM', 'BALCONY', 'BEDROOM', 'OUTDOOR_GARDEN');
CREATE TYPE "CareDifficulty" AS ENUM ('EASY', 'MODERATE', 'EXPERT');
CREATE TYPE "OrderStatus" AS ENUM ('PENDING', 'CONFIRMED', 'SHIPPING', 'DELIVERED', 'CANCELLED');
CREATE TYPE "PaymentMethod" AS ENUM ('COD', 'BANK_TRANSFER');
CREATE TYPE "PaymentStatus" AS ENUM ('UNPAID', 'PAID', 'REFUNDED');
CREATE TYPE "InventoryTransactionType" AS ENUM ('IMPORT', 'SALE', 'CANCEL_RESTOCK', 'ADJUSTMENT');
CREATE TYPE "DiscountType" AS ENUM ('PERCENTAGE', 'FIXED_AMOUNT');
CREATE TYPE "ContactStatus" AS ENUM ('NEW', 'IN_PROGRESS', 'RESOLVED');
CREATE TYPE "QuestionType" AS ENUM ('SINGLE_CHOICE', 'MULTIPLE_CHOICE');
CREATE TYPE "BehaviorEventType" AS ENUM (
  'VIEW_PRODUCT', 'SEARCH', 'FILTER_APPLIED', 'ADD_TO_WISHLIST',
  'REMOVE_FROM_WISHLIST', 'ADD_TO_CART', 'PURCHASE', 'CLICK_RECOMMENDATION'
);

-- 2. USERS & ROLES
CREATE TABLE "users" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "email" VARCHAR(255) UNIQUE NOT NULL,
    "password_hash" VARCHAR(255) NOT NULL,
    "full_name" VARCHAR(255) NOT NULL,
    "phone_number" VARCHAR(20),
    "avatar_url" TEXT,
    "role" "Role" DEFAULT 'CUSTOMER',
    "is_active" BOOLEAN DEFAULT TRUE,
    "created_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "addresses" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "recipient_name" VARCHAR(255) NOT NULL,
    "phone_number" VARCHAR(20) NOT NULL,
    "province" VARCHAR(100) NOT NULL,
    "district" VARCHAR(100) NOT NULL,
    "ward" VARCHAR(100) NOT NULL,
    "street_address" TEXT NOT NULL,
    "is_default" BOOLEAN DEFAULT FALSE,
    "created_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. CATEGORIES & PRODUCTS
CREATE TABLE "categories" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "name" VARCHAR(255) UNIQUE NOT NULL,
    "slug" VARCHAR(255) UNIQUE NOT NULL,
    "description" TEXT,
    "image_url" TEXT,
    "parent_id" UUID REFERENCES "categories"("id") ON DELETE RESTRICT,
    "is_active" BOOLEAN DEFAULT TRUE,
    "display_order" INT DEFAULT 0,
    "created_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "products" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "category_id" UUID NOT NULL REFERENCES "categories"("id") ON DELETE RESTRICT,
    "name" VARCHAR(255) NOT NULL,
    "slug" VARCHAR(255) UNIQUE NOT NULL,
    "sku" VARCHAR(100) UNIQUE NOT NULL,
    "short_desc" TEXT,
    "description" TEXT,
    "original_price" NUMERIC(12, 2) NOT NULL,
    "sale_price" NUMERIC(12, 2),
    "stock_quantity" INT DEFAULT 0,
    "sold_quantity" INT DEFAULT 0,
    "is_active" BOOLEAN DEFAULT TRUE,
    "is_featured" BOOLEAN DEFAULT FALSE,
    "created_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "product_images" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "product_id" UUID NOT NULL REFERENCES "products"("id") ON DELETE CASCADE,
    "image_url" TEXT NOT NULL,
    "is_primary" BOOLEAN DEFAULT FALSE,
    "display_order" INT DEFAULT 0,
    "created_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "plant_attributes" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "product_id" UUID UNIQUE NOT NULL REFERENCES "products"("id") ON DELETE CASCADE,
    "light_requirement" "LightRequirement" NOT NULL,
    "water_need" "WaterNeed" NOT NULL,
    "placement_space" "PlacementSpace" NOT NULL,
    "care_difficulty" "CareDifficulty" NOT NULL,
    "temperature_range" VARCHAR(100),
    "environment" VARCHAR(255),
    "is_pet_friendly" BOOLEAN DEFAULT FALSE,
    "is_air_purifying" BOOLEAN DEFAULT TRUE,
    "care_instructions" TEXT,
    "created_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. CARTS, ORDERS & INVENTORY
CREATE TABLE "carts" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "user_id" UUID UNIQUE NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "cart_items" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "cart_id" UUID NOT NULL REFERENCES "carts"("id") ON DELETE CASCADE,
    "product_id" UUID NOT NULL REFERENCES "products"("id") ON DELETE CASCADE,
    "quantity" INT DEFAULT 1,
    "created_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE("cart_id", "product_id")
);

CREATE TABLE "orders" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "order_code" VARCHAR(50) UNIQUE NOT NULL,
    "user_id" UUID NOT NULL REFERENCES "users"("id") ON DELETE RESTRICT,
    "recipient_name" VARCHAR(255) NOT NULL,
    "phone_number" VARCHAR(20) NOT NULL,
    "shipping_address" TEXT NOT NULL,
    "payment_method" "PaymentMethod" NOT NULL,
    "payment_status" "PaymentStatus" DEFAULT 'UNPAID',
    "order_status" "OrderStatus" DEFAULT 'PENDING',
    "subtotal_amount" NUMERIC(12, 2) NOT NULL,
    "discount_amount" NUMERIC(12, 2) DEFAULT 0,
    "shipping_fee" NUMERIC(12, 2) DEFAULT 0,
    "total_amount" NUMERIC(12, 2) NOT NULL,
    "coupon_code" VARCHAR(50),
    "note" TEXT,
    "paid_at" TIMESTAMP WITH TIME ZONE,
    "cancelled_at" TIMESTAMP WITH TIME ZONE,
    "cancel_reason" TEXT,
    "created_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "order_items" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "order_id" UUID NOT NULL REFERENCES "orders"("id") ON DELETE CASCADE,
    "product_id" UUID NOT NULL REFERENCES "products"("id") ON DELETE RESTRICT,
    "product_name" VARCHAR(255) NOT NULL,
    "product_image" TEXT,
    "unit_price" NUMERIC(12, 2) NOT NULL,
    "quantity" INT NOT NULL,
    "total_price" NUMERIC(12, 2) NOT NULL
);

CREATE TABLE "order_status_history" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "order_id" UUID NOT NULL REFERENCES "orders"("id") ON DELETE CASCADE,
    "status" "OrderStatus" NOT NULL,
    "note" TEXT,
    "created_by" VARCHAR(255),
    "created_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "inventory_transactions" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "product_id" UUID NOT NULL REFERENCES "products"("id") ON DELETE CASCADE,
    "transaction_type" "InventoryTransactionType" NOT NULL,
    "quantity" INT NOT NULL,
    "previous_stock" INT NOT NULL,
    "new_stock" INT NOT NULL,
    "reason" TEXT,
    "created_by" VARCHAR(255),
    "created_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. COUPONS & REVIEWS
CREATE TABLE "coupons" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "code" VARCHAR(50) UNIQUE NOT NULL,
    "description" TEXT,
    "discount_type" "DiscountType" NOT NULL,
    "discount_value" NUMERIC(12, 2) NOT NULL,
    "min_order_value" NUMERIC(12, 2) DEFAULT 0,
    "max_discount_amount" NUMERIC(12, 2),
    "usage_limit" INT,
    "used_count" INT DEFAULT 0,
    "start_date" TIMESTAMP WITH TIME ZONE NOT NULL,
    "end_date" TIMESTAMP WITH TIME ZONE NOT NULL,
    "is_active" BOOLEAN DEFAULT TRUE,
    "created_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "reviews" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "product_id" UUID NOT NULL REFERENCES "products"("id") ON DELETE CASCADE,
    "user_id" UUID NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "order_id" UUID NOT NULL REFERENCES "orders"("id") ON DELETE CASCADE,
    "rating" INT CHECK (rating >= 1 AND rating <= 5) NOT NULL,
    "comment" TEXT,
    "is_visible" BOOLEAN DEFAULT TRUE,
    "created_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE("user_id", "product_id", "order_id")
);

-- 6. CMS MARKETING
CREATE TABLE "banners" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "title" VARCHAR(255) NOT NULL,
    "image_url" TEXT NOT NULL,
    "link_url" TEXT,
    "position" VARCHAR(50) DEFAULT 'HOME_HERO',
    "display_order" INT DEFAULT 0,
    "is_active" BOOLEAN DEFAULT TRUE,
    "start_date" TIMESTAMP WITH TIME ZONE,
    "end_date" TIMESTAMP WITH TIME ZONE,
    "created_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "posts" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "title" VARCHAR(255) NOT NULL,
    "slug" VARCHAR(255) UNIQUE NOT NULL,
    "excerpt" TEXT,
    "content" TEXT NOT NULL,
    "thumbnail_url" TEXT,
    "category" VARCHAR(50) DEFAULT 'CARE_GUIDE',
    "is_published" BOOLEAN DEFAULT TRUE,
    "views_count" INT DEFAULT 0,
    "created_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "contact_requests" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "user_id" UUID REFERENCES "users"("id") ON DELETE SET NULL,
    "full_name" VARCHAR(255) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "phone" VARCHAR(20),
    "subject" VARCHAR(255) NOT NULL,
    "message" TEXT NOT NULL,
    "status" "ContactStatus" DEFAULT 'NEW',
    "reply_content" TEXT,
    "responded_at" TIMESTAMP WITH TIME ZONE,
    "created_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. SURVEY & BEHAVIOR TRACKING (AI DATA)
CREATE TABLE "survey_questions" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "question_text" TEXT NOT NULL,
    "question_type" "QuestionType" DEFAULT 'SINGLE_CHOICE',
    "target_field" VARCHAR(50) NOT NULL,
    "display_order" INT DEFAULT 0,
    "is_required" BOOLEAN DEFAULT TRUE,
    "is_active" BOOLEAN DEFAULT TRUE
);

CREATE TABLE "survey_options" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "question_id" UUID NOT NULL REFERENCES "survey_questions"("id") ON DELETE CASCADE,
    "option_text" VARCHAR(255) NOT NULL,
    "option_value" VARCHAR(100) NOT NULL,
    "display_order" INT DEFAULT 0
);

CREATE TABLE "user_preference_profiles" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "user_id" UUID UNIQUE NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "light_preference" "LightRequirement",
    "water_frequency" "WaterNeed",
    "target_space" "PlacementSpace",
    "care_level" "CareDifficulty",
    "primary_goal" VARCHAR(100),
    "budget_min" NUMERIC(12, 2),
    "budget_max" NUMERIC(12, 2),
    "raw_answers" JSONB,
    "created_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "user_behavior_logs" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "user_id" UUID REFERENCES "users"("id") ON DELETE SET NULL,
    "session_id" VARCHAR(255),
    "event_type" "BehaviorEventType" NOT NULL,
    "product_id" UUID REFERENCES "products"("id") ON DELETE SET NULL,
    "source" VARCHAR(100),
    "metadata" JSONB,
    "created_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- INDEXES FOR PERFORMANCE
CREATE INDEX "idx_products_category" ON "products"("category_id");
CREATE INDEX "idx_products_active_featured" ON "products"("is_active", "is_featured");
CREATE INDEX "idx_orders_user" ON "orders"("user_id");
CREATE INDEX "idx_orders_status" ON "orders"("order_status");
CREATE INDEX "idx_behavior_user_event" ON "user_behavior_logs"("user_id", "event_type");
CREATE INDEX "idx_behavior_created" ON "user_behavior_logs"("created_at");

