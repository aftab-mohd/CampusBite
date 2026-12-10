# Product Requirements Document (PRD) — CampusBite

## 1. Project Overview
**CampusBite** is a campus cafe pre-order web application that lets students browse the cafeteria menu online, add dishes to a cart, choose a pickup time, and place a pre-order ahead of time to skip long counter queues.

---

## 2. Problem Statement
During short college breaks, students face long waiting lines at the campus cafeteria and often miss out on items or run late for classes. At the same time, cafe staff face sudden rush-hour order spikes without advance visibility.

---

## 3. Target Users
- **Students:** Browse the menu, filter Veg/Non-Veg choices, build a cart, enter a pickup time, and submit pre-orders.
- **Cafe Staff (Planned):** View incoming pre-orders in order, track preparation status, and manage item availability.

---

## 4. Key Features & Scope

### Currently Implemented
1. **Categorized Cafe Menu (`58` items across `8` categories):**
   - Categories: `PIZZAS`, `PASTAS`, `APPETIZERS AND SIDES`, `COFFEE`, `RICE BOWLS`, `BURGERS AND SANDWICHES`, `BEVERAGES`, and `DESSERTS`.
   - Categories with savory dishes display separate **VEG (🟢)** and **NON-VEG (🔴)** subsections.
   - Each dish card displays name, description, price in `₹`, preparation time (in minutes), and availability status (`AVAILABLE` / Out of Stock).
   - Quick category navigation bar at the top for jumping to any section.
2. **Interactive Shopping Cart:**
   - Add dishes via **Add to Cart**.
   - Adjust item quantities with `+` and `-` buttons (automatically removes an item when quantity reaches `0`).
   - Live calculation of total item count and total order price (`₹`).
3. **Pre-Order Checkout Form:**
   - Captures `studentName` and `pickupTime`.
   - Submits the cart to the backend (`POST /api/orders`) and displays an order confirmation banner with Order ID, student name, pickup time, total price, and `PENDING` status.
4. **Server-Side Price & Input Validation:**
   - Backend checks that `studentName`, `pickupTime`, and `items` are present and calculates `totalPrice` securely on the server using official menu prices.

### Planned Next Phases
1. **Persistent Databases:**
   - **PostgreSQL** (`menu_items` and `orders` tables) for reliable relational storage.
   - **MongoDB** for flexible data such as AI assistant chat logs and student reviews.
2. **Cafe Staff Dashboard:** View live orders (`GET /api/orders`) and update order status (`PENDING` → `PREPARING` → `READY`).
3. **AI Menu Assistant:** Help students ask natural questions (e.g., *"What vegan snacks are quick?"*).
4. **Authentication & Payments:** Student/staff login and digital payment integration.

---

## 5. Non-Functional Requirements
- **Security:** Never trust client-sent total prices; keep database passwords and API keys in `.env` (excluded via `.gitignore`).
- **Usability:** Clean, beginner-friendly single-page menu layout with clear Veg/Non-Veg indicators and instant feedback.
- **Maintainability:** Separate `frontend/` (React + TypeScript) and `backend/` (Node.js + Express) folders.