
-- 1. USERS TABLE
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role VARCHAR(20) NOT NULL
        CHECK (role IN ('STUDENT', 'MANAGER', 'STAFF')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. MENU ITEMS TABLE
CREATE TABLE IF NOT EXISTS menu_items (
    id SERIAL PRIMARY KEY,
    category VARCHAR(100) NOT NULL,
    food_type VARCHAR(20)
        CHECK (food_type IN ('VEG', 'NON_VEG')),
    item_name VARCHAR(150) NOT NULL,
    description TEXT,
    price_paise INTEGER NOT NULL CHECK (price_paise >= 0),
    image TEXT,
    preparation_time INTEGER NOT NULL DEFAULT 10,
    availability_status VARCHAR(20) DEFAULT 'AVAILABLE'
        CHECK (availability_status IN ('AVAILABLE', 'UNAVAILABLE'))
);

-- 3. PICKUP SLOTS TABLE
CREATE TABLE IF NOT EXISTS pickup_slots (
    id SERIAL PRIMARY KEY,
    start_at TIMESTAMP NOT NULL,
    end_at TIMESTAMP NOT NULL,
    max_orders INTEGER NOT NULL CHECK (max_orders > 0),
    is_open BOOLEAN DEFAULT TRUE,
    CHECK (end_at > start_at)
);

-- 4. ORDERS TABLE
CREATE TABLE IF NOT EXISTS orders (
    id SERIAL PRIMARY KEY,
    order_number VARCHAR(50) UNIQUE NOT NULL,
    user_id INTEGER REFERENCES users(id),
    slot_id INTEGER REFERENCES pickup_slots(id),
    source VARCHAR(20) NOT NULL
        CHECK (source IN ('PREORDER', 'WALK_IN')),
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING_PAYMENT'
        CHECK (status IN (
            'PENDING_PAYMENT',
            'PLACED',
            'ACCEPTED',
            'PREPARING',
            'READY',
            'COLLECTED',
            'CANCELLED'
        )),
    total_amount_paise INTEGER NOT NULL
        CHECK (total_amount_paise >= 0),
    pickup_deadline TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. ORDER ITEMS TABLE
CREATE TABLE IF NOT EXISTS order_items (
    id SERIAL PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    menu_item_id INTEGER REFERENCES menu_items(id),
    item_name_snapshot VARCHAR(150) NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price_paise INTEGER NOT NULL,
    prep_minutes_snapshot INTEGER NOT NULL
);

-- 6. PAYMENTS TABLE
CREATE TABLE IF NOT EXISTS payments (
    id SERIAL PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders(id),
    provider_order_id VARCHAR(150) UNIQUE,
    provider_payment_id VARCHAR(150) UNIQUE,
    amount_paise INTEGER NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING'
        CHECK (status IN (
            'PENDING',
            'SUCCESS',
            'FAILED',
            'REFUNDED'
        )),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 7. KITCHEN LOAD TABLE
CREATE TABLE IF NOT EXISTS kitchen_load (
    id SERIAL PRIMARY KEY,
    slot_id INTEGER REFERENCES pickup_slots(id),
    manual_order_count INTEGER DEFAULT 0,
    estimated_work_minutes INTEGER DEFAULT 0,
    updated_by INTEGER REFERENCES users(id),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 8. ORDER EVENTS TABLE
CREATE TABLE IF NOT EXISTS order_events (
    id SERIAL PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders(id),
    old_status VARCHAR(30),
    new_status VARCHAR(30) NOT NULL,
    changed_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- INDEXES FOR FASTER SEARCH
CREATE INDEX IF NOT EXISTS idx_orders_user
ON orders(user_id);

CREATE INDEX IF NOT EXISTS idx_orders_status
ON orders(status);

CREATE INDEX IF NOT EXISTS idx_orders_created
ON orders(created_at);

CREATE INDEX IF NOT EXISTS idx_menu_category
ON menu_items(category);

CREATE INDEX IF NOT EXISTS idx_order_items_order
ON order_items(order_id);
