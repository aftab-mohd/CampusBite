# High-Level Design (HLD) — CampusBite

## 1. System Architecture
CampusBite uses a decoupled **Client–Server Architecture** with separate `frontend/` and `backend/` applications communicating over HTTP/JSON REST APIs.

```text
+-----------------------------------+
|        Student Browser            |
|  React + TypeScript + Vite        |
|  (http://localhost:5173)          |
+-----------------+-----------------+
                  |
                  |  HTTP / JSON (CORS enabled)
                  |  GET /api/menu, POST /api/orders
                  v
+-----------------------------------+
|        Backend REST API           |
|  Node.js + Express.js             |
|  (http://localhost:5000)          |
+--------+-----------------+--------+
         |                 |
         v                 v
+-----------------+ +-------------------+
|   PostgreSQL    | |     MongoDB       |
|  (Planned DB)   | |   (Planned DB)    |
|  menu_items,    | |  AI chat history, |
|  orders         | |  reviews/logs     |
+-----------------+ +-------------------+
```

---

## 2. Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite | Fast single-page UI for menu browsing, cart state, and pre-order checkout |
| **Backend** | Node.js, Express 5, CORS, dotenv | REST API server handling routing, validation, and price calculation |
| **Relational DB (Planned)** | PostgreSQL (`pg`) | Structured storage for `menu_items` and `orders` with strict schemas |
| **NoSQL DB (Planned)** | MongoDB | Flexible JSON-document storage for AI assistant chats and feedback |
| **AI Layer (Planned)** | AI Assistant Integration | Answers student menu questions and recommends dishes |

---

## 3. Module Responsibilities

### A. Frontend (`frontend/`)
- Fetches the full menu once on page load (`GET /api/menu`).
- Organizes dishes into `8` category sections and Veg/Non-Veg subsections.
- Manages local UI state (`cart`, `studentName`, `pickupTime`, `loading`, `error`, `confirmedOrder`).
- Sends checkout requests (`POST /api/orders`) and renders confirmation or error messages.

### B. Backend (`backend/`)
- Loads Express middleware:
  - `cors()` so the React app (`localhost:5173`) is allowed to call the API (`localhost:5000`).
  - `express.json()` so incoming JSON request bodies are parsed into `req.body`.
- Exposes REST endpoints (`/`, `/api/menu`, `/api/orders`).
- Validates order payloads and computes authoritative `totalPrice` from `menuData.js` (to be migrated to PostgreSQL).

---

## 4. Key Data Flows

### Flow 1: Loading the Menu
1. User opens `http://localhost:5173`.
2. `App.tsx` triggers `useEffect` on mount and calls `GET http://localhost:5000/api/menu`.
3. Express returns the `58` menu items from `menuData.js` as JSON.
4. React stores them in `menuItems` state and renders `MenuGrid` sections.

### Flow 2: Placing a Pre-Order
1. Student adds items to cart and fills in `studentName` and `pickupTime`.
2. Frontend sends `POST http://localhost:5000/api/orders` with JSON `{ studentName, pickupTime, items }`.
3. Backend validates fields, looks up each `id` in `menuItems`, calculates `totalPrice`, creates an order object with status `PENDING`, and returns HTTP `201`.
4. Frontend clears the cart and displays the confirmed order details.

---

## 5. Why Two Databases? (Design Decision)
- **PostgreSQL:** Best for financial/transactional data (`menu_items`, `orders`) where strict columns, data types, and relationships prevent errors.
- **MongoDB:** Best for unstructured or evolving data like AI conversation logs and user reviews.