# High-Level Design (HLD) — CampusBite

## 1. Project Overview

CampusBite is a university cafe pre-order web application that allows students to browse the cafe menu, place food orders in advance, select pickup slots, and pay online.

The cafe staff use a separate management application to view orders, manage food availability, and update order preparation status.

The system aims to reduce waiting time during college lunch breaks and improve cafe order management.

## 2. System Architecture

CampusBite follows a client-server architecture with two separate React applications, one Node.js backend, and a PostgreSQL database.

```text
+---------------------------+     +---------------------------+
|       Student App         |     |     Management App        |
|    React + TypeScript     |     |    React + TypeScript     |
|                           |     |                           |
| Menu, Cart, Pickup Slots  |     | Dashboard, Orders,        |
| Online Payment            |     | Food Availability         |
+-------------+-------------+     +-------------+-------------+
              |                                 |
              +---------------+-----------------+
                              |
                         HTTP / JSON
                         REST APIs
                              |
                 +------------v------------+
                 |       Backend API       |
                 |     Node.js + Express   |
                 |        Port 5000        |
                 +------------+------------+
                              |
                 +------------v------------+
                 |       PostgreSQL        |
                 |                         |
                 | Menu, Orders, Payments, |
                 | Pickup Slots, Users,    |
                 | Order Events            |
                 +-------------------------+

                              |
                 +------------v------------+
                 |        Razorpay         |
                 |     Payment Gateway     |
                 |       Test Mode         |
                 +-------------------------+
```

## 3. Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Student Frontend | React 19, TypeScript, Vite | Menu browsing, cart and student checkout |
| Management Frontend | React, TypeScript, Vite | Cafe dashboard and order management |
| Backend | Node.js, Express.js | REST API and business logic |
| Database | PostgreSQL | Persistent storage of menu, orders and payments |
| Database Driver | pg | Backend connection to PostgreSQL |
| Payment Gateway | Razorpay | Online payment processing |
| Middleware | CORS, express.json, dotenv | API communication, JSON parsing and environment configuration |
| Version Control | Git and GitHub | Source code management |

## 4. Application Modules

### A. Student Application (`frontend/`)

Responsibilities:

- Displays the cafe menu containing 58 food items.
- Organizes menu items into categories.
- Displays food prices, descriptions and preparation times.
- Shows food availability.
- Allows students to add items to their cart and change quantities.
- Displays available pickup slots.
- Creates pre-orders through the backend.
- Opens Razorpay Checkout for payment.
- Displays order confirmation after successful payment.

### B. Cafe Management Application (`management-app/`)

Responsibilities:

- Displays the cafe management dashboard.
- Shows order statistics.
- Displays incoming pre-orders.
- Allows staff to view order details.
- Displays order placement time and pickup start/end times.
- Allows staff to accept orders.
- Updates order status through the preparation workflow.
- Allows staff to mark orders as ready and collected.
- Allows staff to mark food items as available or unavailable.

### C. Backend (`backend/`)

Responsibilities:

- Provides REST API endpoints.
- Connects to PostgreSQL.
- Retrieves menu and order information.
- Validates order details.
- Calculates order totals using database prices.
- Checks pickup slot availability and capacity.
- Creates pending payment records.
- Creates Razorpay payment orders.
- Verifies payment signatures.
- Updates payment and order statuses.
- Maintains order status history.

### D. Database

PostgreSQL stores the application's structured data.

Main tables:

- `users`
- `menu_items`
- `pickup_slots`
- `orders`
- `order_items`
- `payments`
- `kitchen_load`
- `order_events`

### E. Payment Gateway

Razorpay is integrated in Test Mode.

Payment workflow:

1. Student submits a pre-order.
2. Backend creates a CampusBite order with `PENDING_PAYMENT` status.
3. Backend creates a Razorpay payment order.
4. Razorpay Checkout opens in the Student App.
5. Student completes the test payment.
6. Backend verifies the payment signature.
7. Payment status changes to `SUCCESS`.
8. CampusBite order status changes to `PLACED`.

## 5. Key Data Flows

### Flow 1: Loading the Menu

1. Student opens the Student App.
2. React requests `GET /api/menu`.
3. Backend retrieves menu items from PostgreSQL.
4. Backend returns menu data as JSON.
5. Student App displays the available dishes.

### Flow 2: Placing a Pre-Order

1. Student selects food items.
2. Student adds items to the cart.
3. Student selects an available pickup slot.
4. Student submits the order.
5. Backend validates the menu items and pickup slot.
6. Backend checks slot capacity.
7. Backend calculates the total amount.
8. Backend saves the order, ordernext