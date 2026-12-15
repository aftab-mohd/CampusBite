# Low-Level Design (LLD) — CampusBite

## 1. Repository Structure

```text
CampusBite/
├── .gitignore
├── PRD.md
├── HLD.md
├── LLD.md
│
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── database/
│   │   └── schema.sql
│   ├── index.js
│   ├── menuData.js
│   ├── seed-menu.js
│   ├── package.json
│   ├── package-lock.json
│   └── .env
│
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts
│   ├── .env
│   └── src/
│       ├── main.tsx
│       ├── App.tsx
│       ├── App.css
│       └── index.css
│
└── management-app/
    ├── index.html
    ├── package.json
    ├── vite.config.ts
    ├── .env
    └── src/
        ├── main.tsx
        ├── App.tsx
        └── App.css
```

Note: `.env` files contain private configuration and must not be committed to GitHub.

## 2. Technology Stack

- Frontend: React, TypeScript and Vite.
- Backend: Node.js and Express.js.
- Database: PostgreSQL.
- Database driver: pg.
- Payment gateway: Razorpay Test Mode.
- Middleware: CORS, Express JSON and dotenv.
- Version control: Git and GitHub.

## 3. Backend API Specification

Backend base URL during local development:

`http://localhost:5000`

### 3.1 Menu APIs

#### GET /

Purpose: Check whether the backend server is running.

#### GET /api/menu

Purpose: Retrieve all menu items.

Response: JSON array containing menu item details, including ID, category, food type, name, description, price, image, preparation time and availability.

#### GET /api/menu/:id

Purpose: Retrieve a particular menu item using its ID.

#### PATCH /api/menu/:id/availability

Purpose: Update the availability of a food item.

Request body:

```json
{
  "availability_status": "UNAVAILABLE"
}
```

Allowed values:

- AVAILABLE
- UNAVAILABLE

### 3.2 Order APIs

#### GET /api/orders

Purpose: Retrieve all orders with their associated items.

#### GET /api/orders/:id

Purpose: Retrieve order details, including:

- Order number
- Order status
- Total amount
- Order placement date and time
- Pickup start time
- Pickup end time
- Ordered food items

#### POST /api/orders

Purpose: Create a student pre-order.

Request body:

```json
{
  "slot_id": 1,
  "items": [
    {
      "id": 1,
      "quantity": 2
    }
  ]
}
```

Validation:

- Items must be provided.
- Menu item IDs must be valid.
- Quantities must be positive whole numbers.
- Food items must be available.
- Pickup slot must exist and be open.
- Pickup slot must have remaining capacity.

The backend calculates the order amount using database prices rather than trusting prices sent by the frontend.

Initial order status: `PENDING_PAYMENT`.

#### PATCH /api/orders/:id/status

Purpose: Update the order preparation status.

Allowed transitions:

```text
PENDING_PAYMENT → PLACED
PLACED → ACCEPTED
ACCEPTED → PREPARING
PREPARING → READY
READY → COLLECTED
```

The backend checks successful payment before allowing the order to move from `PENDING_PAYMENT` to `PLACED`.

### 3.3 Pickup Slot APIs

#### GET /api/pickup-slots

Purpose: Retrieve future open pickup slots with available capacity.

Response includes:

- Slot ID
- Start time
- End time
- Maximum orders
- Booked orders
- Remaining orders

#### POST /api/pickup-slots

Purpose: Create a new pickup slot.

Request body:

```json
{
  "start_at": "2026-12-15T14:00:00",
  "end_at": "2026-12-15T14:15:00",
  "max_orders": 10
}
```

### 3.4 Payment APIs

#### POST /api/payments/create-order

Purpose: Create a Razorpay payment order for an existing CampusBite order.

Request body:

```json
{
  "order_id": 1
}
```

The backend retrieves the order amount from PostgreSQL and creates a Razorpay order in INR.

#### POST /api/payments/verify

Purpose: Verify Razorpay payment signature and update the payment record.

The backend receives:

- campusbite_order_id
- razorpay_order_id
- razorpay_payment_id
- razorpay_signature

After successful verification, the payment status is updated to `SUCCESS`.

## 4. Database Design

CampusBite uses PostgreSQL for persistent storage.

### Main Tables

| Table | Purpose |
|---|---|
| users | Stores student and user information |
| menu_items | Stores cafe menu items and availability |
| pickup_slots | Stores pickup schedules and capacity |
| orders | Stores customer order information |
| order_items | Stores individual food items in each order |
| payments | Stores payment information |
| kitchen_load | Stores kitchen workload information |
| order_events | Stores order status history |

### Important Relationships

- One order can contain multiple order items.
- One order can have a payment record.
- One pickup slot can be associated with multiple orders.
- One menu item can appear in multiple order items.
- One order can have multiple status history events.

## 5. Order and Payment Data Models

### Order

Important fields:

- id
- order_number
- user_id
- slot_id
- source
- status
- total_amount_paise
- pickup_deadline
- created_at

### Order Item

Important fields:

- id
- order_id
- menu_item_id
- item_name_snapshot
- quantity
- unit_price_paise
- prep_minutes_snapshot

### Payment

Important fields:

- id
- order_id
- provider_order_id
- provider_payment_id
- amount_paise
- status
- created_at

### Pickup Slot

Important fields:

- id
- start_at
- end_at
- max_orders
- is_open

## 6. Frontend Design

### Student Application

Main responsibilities:

- Fetch and display menu items.
- Organize menu by categories.
- Add and remove cart items.
- Calculate the displayed cart total.
- Fetch available pickup slots.
- Submit pre-orders.
- Open Razorpay Checkout.
- Display successful payment and order confirmation.

### Management Application

Main responsibilities:

- Display dashboard statistics.
- Fetch and display orders.
- View order details.
- Display pickup schedule.
- Accept orders.
- Update order preparation status.
- Mark orders as ready and collected.
- Manage food availability.

## 7. Error Handling

The backend returns appropriate HTTP error responses for invalid requests and failed operations.

Examples:

- 400: Invalid input, unavailable food or full pickup slot.
- 404: Menu item, order or pickup slot not found.
- 500: Unexpected server or database error.

The frontend displays error messages when API requests fail.

## 8. Security Considerations

- Database credentials are stored in environment variables.
- Razorpay API credentials are stored in backend environment variables.
- Secret keys must never be exposed in frontend code or GitHub.
- Backend calculates the actual order amount using database prices.
- Payment signature verification is performed on the backend.
- PostgreSQL transactions protect order creation and pickup slot capacity checks.

The current Razorpay integration is configured for testing. Additional payment verification, authorization and refund controls are required before production deployment.

## 9. Testing Performed

The following application workflows have been tested:

1. Retrieving all 58 menu items.
2. Retrieving an individual menu item.
3. Creating student pre-orders.
4. Saving orders and order items in PostgreSQL.
5. Checking pickup slot availability and capacity.
6. Updating food availability.
7. Creating Razorpay Test Mode payment orders.
8. Completing test payments and verifying payment signatures.
9. Updating order status from PLACED to ACCEPTED.
10. Moving orders through PREPARING and READY.
11. Marking orders as COLLECTED.
12. Viewing orders in the Management App.

## 10. Future Improvements

- User authentication and authorization.
- Production payment verification and refund handling.
- Walk-in order management.
- Email or SMS notifications.
- AI-based menu recommendations.
- Cloud deployment and production monitoring.
