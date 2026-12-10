# Low-Level Design (LLD) — CampusBite

## 1. Repository & Directory Structure

```text
CampusBite/
├── .gitignore                 # Ignores node_modules/, .env, dist/, logs
├── PRD.md                     # Product Requirements Document
├── HLD.md                     # High-Level Architecture Design
├── LLD.md                     # Low-Level Component & API Design
├── backend/
│   ├── index.js               # Express server, middleware, and API routes (Port 5000)
│   ├── menuData.js            # 58 menu items dataset (seed source for PostgreSQL)
│   ├── package.json           # Dependencies: express, cors, pg, dotenv
│   └── package-lock.json
└── frontend/
    ├── index.html             # HTML root container (<div id="root">)
    ├── package.json           # Dependencies: react, react-dom; Vite + TypeScript
    ├── vite.config.ts         # Vite configuration
    └── src/
        ├── main.tsx           # React entrypoint mounting <App />
        ├── App.tsx            # Main application state, cart logic, order form, MenuGrid
        ├── App.css            # Layout, card grid, cart, and button styles
        └── index.css          # Base global styles
```

---

## 2. Backend API Specification (`backend/index.js`)

### Middleware Order
1. `app.use(cors())` — Enables cross-origin requests from the React frontend before any route runs.
2. `app.use(express.json())` — Parses JSON payloads into `req.body`.

### Endpoints

#### `GET /`
- **Purpose:** Health/welcome check.
- **Response (`200 OK`):** Plain text `"Welcome to the Campus Cafe API!"`.

#### `GET /api/menu`
- **Purpose:** Returns all `58` menu items.
- **Response (`200 OK`):** JSON array of `MenuItem` objects from `menuData.js`.

#### `GET /api/orders`
- **Purpose:** Returns all placed pre-orders currently stored in `orders`.
- **Response (`200 OK`):** JSON array of `Order` objects.

#### `POST /api/orders`
- **Purpose:** Validates and creates a new student pre-order.
- **Request Body (`application/json`):**
  ```json
  {
    "studentName": "Aftab",
    "pickupTime": "1:15 PM",
    "items": [
      { "id": 1, "quantity": 2 }
    ]
  }
  ```
- **Validation Rules (`400 Bad Request`):**
  - Rejects if `studentName` is missing, `pickupTime` is missing, or `items` is not a non-empty array.
  - Rejects if any `cartItem.id` does not exist in `menuItems`.
- **Server-Side Calculation:** Loops over `items` and sums `officialItem.price * cartItem.quantity`.
- **Response (`201 Created`):**
  ```json
  {
    "id": 1,
    "studentName": "Aftab",
    "pickupTime": "1:15 PM",
    "items": [{ "id": 1, "quantity": 2 }],
    "totalPrice": 298,
    "status": "PENDING",
    "createdAt": "2026-12-10T17:30:00.000Z"
  }
  ```

---

## 3. Data Models & Planned Database Schemas

### TypeScript Interfaces (`frontend/src/App.tsx`)
- **`MenuItem`:** `{ id, category, food_type ('VEG' | 'NON_VEG'), item_name, description, price, image, preparation_time, availability_status }`
- **`CartItem`:** Extends `MenuItem` with `quantity: number`
- **`ConfirmedOrder`:** `{ id, studentName, pickupTime, totalPrice, status }`

### Planned PostgreSQL Tables
```sql
CREATE TABLE menu_items (
  id SERIAL PRIMARY KEY,
  category VARCHAR(50) NOT NULL,
  food_type VARCHAR(10) NOT NULL,
  item_name VARCHAR(100) NOT NULL,
  description TEXT,
  price INTEGER NOT NULL,
  image VARCHAR(255),
  preparation_time INTEGER NOT NULL,
  availability_status VARCHAR(20) DEFAULT 'AVAILABLE'
);

CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  student_name VARCHAR(100) NOT NULL,
  pickup_time VARCHAR(50) NOT NULL,
  items JSONB NOT NULL,
  total_price INTEGER NOT NULL,
  status VARCHAR(20) DEFAULT 'PENDING',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 4. Frontend Component & State Design (`frontend/src/App.tsx`)

### `App` Component State (`useState`)
- `menuItems`: Stores the `58` fetched dishes.
- `cart`: Stores `CartItem[]` selected by the student.
- `loading` / `error`: Tracks menu fetch status.
- `studentName`, `pickupTime`, `submitting`, `orderError`, `confirmedOrder`: Manages checkout form submission and confirmation banner.

### Core Functions
- `addToCart(item)`: Uses immutable array updates (`[...prevCart, ...]` or `.map(...)`) so React re-renders reliably; increments quantity if the dish is already in `cart`.
- `updateQuantity(id, change)`: Updates quantity by `+1` or `-1` and filters out items where `quantity <= 0`.
- `handlePlaceOrder(event)`: Calls `event.preventDefault()`, posts `{ studentName, pickupTime, items }` to `POST /api/orders`, clears `cart` on success, and displays `confirmedOrder`.

### `MenuGrid` Component
- **Props:** `{ items: MenuItem[], onAddToCart: (item: MenuItem) => void }`.
- Renders responsive cards showing dish name, `🟢`/`🔴` Veg/Non-Veg indicator, description, `₹` price, preparation time, and an **Add to Cart** button (disabled if `availability_status !== 'AVAILABLE'`).