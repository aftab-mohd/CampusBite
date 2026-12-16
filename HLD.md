# High-Level Design (HLD) — CampusBite

## 1. Project Overview

CampusBite is a university cafe pre-order web application that allows students to browse the cafe menu, place food orders in advance, select pickup slots, and pay online.

The cafe staff use a separate management application to view orders, manage food availability, and update order preparation status.

CampusBite also integrates Google's Gemini API to provide AI-powered food recommendations based on student preferences.

The system aims to reduce waiting time during college lunch breaks and improve cafe order management.

## 2. System Architecture

CampusBite follows a client-server architecture with two separate React applications, one Node.js backend, a PostgreSQL database, and a MongoDB database.

```text
+---------------------------+     +---------------------------+
|       Student App         |     |     Management App        |
|    React + TypeScript     |     |    React + TypeScript     |
|                           |     |                           |
| Menu, Cart, Pickup Slots  |     | Dashboard, Orders,        |
| Online Payment            |     | Food Availability         |
| AI Recommendations       |     | AI Recommendation History|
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
             +----------------+----------------+
             |                                 |
    +--------v---------+              +--------v---------+
    |   PostgreSQL     |              |     MongoDB      |
    |                  |              |                  |
    | Menu, Orders,    |              | Conversations,   |
    | Payments, Users, |              | AI Recommendations|
    | Pickup Slots,    |              |                  |
    | Order Events     |              |                  |
    +------------------+              +------------------+

                              |
                 +------------v------------+
                 |        Razorpay         |
                 |     Payment Gateway     |
                 |       Test Mode         |
                 +------------------------+

                              |
                 +------------v------------+
                 |       Gemini API        |
                 |   AI Food Recommendations|
                 +------------------------+
```

## 3. Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Student Frontend | React, TypeScript, Vite | Menu browsing, cart and student checkout |
| Client-side Routing | React Router | Navigation between student pages |
| Management Frontend | React, TypeScript, Vite | Cafe dashboard and order management |
| Backend | Node.js, Express.js | REST APIs and business logic |
| Relational Database | PostgreSQL | Menu, orders, payments and pickup slots |
| Database Driver | pg | PostgreSQL connectivity |
| NoSQL Database | MongoDB Atlas | Conversation and AI recommendation storage |
| ODM | Mongoose | MongoDB schema modeling and operations |
| AI Service | Google Gemini API | Personalized food recommendations |
| AI SDK | @google/genai | Gemini API integration |
| Payment Gateway | Razorpay | Online payment processing |
| Middleware | CORS, express.json, dotenv and error middleware | API communication and request processing |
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
- Collects student preferences for AI recommendations.
- Displays Gemini-generated food recommendations.
- Provides navigation between the home page and AI recommendations page.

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
- Displays saved AI recommendation history.

### C. Backend (`backend/`)

Responsibilities:

- Provides REST API endpoints.
- Connects to PostgreSQL and MongoDB.
- Retrieves menu and order information.
- Validates order details.
- Calculates order totals using database prices.
- Checks pickup slot availability and capacity.
- Creates pending payment records.
- Creates Razorpay payment orders.
- Verifies payment signatures and payment details.
- Updates payment and order statuses.
- Maintains order status history.
- Handles conversation CRUD operations.
- Communicates with the Gemini API.
- Validates AI-generated recommendations.
- Saves recommendation history in MongoDB.
- Provides centralized error handling and appropriate HTTP status codes.

### D. PostgreSQL Database

PostgreSQL stores structured application data.

Main tables:

- `users`
- `menu_items`
- `pickup_slots`
- `orders`
- `order_items`
- `payments`
- `kitchen_load`
- `order_events`

It manages relationships using primary keys and foreign keys.

### E. MongoDB Database

MongoDB Atlas stores document-oriented application data.

Main collections:

- `conversations`
- `foodrecommendations`

Mongoose models define the document structures and validation rules.

MongoDB is used for storing conversation messages and AI recommendation history.

### F. Payment Gateway

Razorpay is integrated in Test Mode.

Payment workflow:

1. Student submits a pre-order.
2. Backend creates a CampusBite order with `PENDING_PAYMENT` status.
3. Backend creates a Razorpay payment order.
4. Razorpay Checkout opens in the Student App.
5. Student completes the test payment.
6. Backend verifies the payment signature and payment details.
7. Payment status changes to `SUCCESS`.
8. CampusBite order status changes to `PLACED`.

### G. Gemini AI Integration

Google Gemini API provides food recommendations based on student preferences.

AI workflow:

1. Student enters food preferences.
2. Student App sends the request to the backend.
3. Backend retrieves available menu items from PostgreSQL.
4. Backend sends student preferences and menu information to Gemini.
5. Gemini generates structured JSON recommendations.
6. Backend validates the recommended food names against the available menu.
7. Backend saves recommendation history in MongoDB.
8. Student App displays the recommendations.
9. Management App retrieves and displays saved recommendation history.

## 5. Key Data Flows

### Flow 1: Loading the Menu

1. Student opens the Student App.
2. React requests `GET /api/menu`.
3. Backend retrieves menu items from PostgreSQL.
4. Backend returns menu data as JSON.
5. Student App displays available dishes.

### Flow 2: Placing a Pre-Order

1. Student selects food items.
2. Student adds items to the cart.
3. Student selects an available pickup slot.
4. Student submits the order.
5. Backend validates menu items and pickup slot.
6. Backend checks slot capacity.
7. Backend calculates the total amount.
8. Backend saves the order and order items in PostgreSQL.
9. Backend creates a pending payment record.
10. Student proceeds to Razorpay Checkout.

### Flow 3: Payment Verification

1. Backend creates a Razorpay payment order.
2. Student completes the payment.
3. Frontend sends payment details to the backend.
4. Backend verifies the payment signature.
5. Backend checks the payment details with Razorpay.
6. Backend updates the payment record.
7. Order status changes to `PLACED` after successful verification.

### Flow 4: Order Management

1. Management App requests orders from the backend.
2. Backend retrieves orders and associated items from PostgreSQL.
3. Staff views incoming orders.
4. Staff accepts an order.
5. Staff updates preparation status.
6. Staff marks the order as ready.
7. Staff marks the order as collected.
8. Backend stores status history in PostgreSQL.

### Flow 5: AI Food Recommendations

1. Student enters their name and food preferences.
2. Student App sends a POST request to `/api/ai/recommend`.
3. Backend validates the request.
4. Backend retrieves available menu items from PostgreSQL.
5. Gemini receives a structured prompt containing preferences and available menu information.
6. Gemini returns JSON recommendations.
7. Backend validates recommendations against available food items.
8. Backend stores the recommendation record in MongoDB.
9. Student App displays the recommendations.

### Flow 6: MongoDB Conversation Management

1. Frontend or API client sends a conversation request.
2. Express routes validate the request.
3. Mongoose performs the required MongoDB operation.
4. MongoDB stores or retrieves the conversation document.
5. Backend returns the result as JSON.

Supported operations include creating, retrieving, updating and deleting conversations.

## 6. Order Status Workflow

```text
PENDING_PAYMENT
       |
       | Payment Successful
       v
     PLACED
       |
       v
    ACCEPTED
       |
       v
   PREPARING
       |
       v
     READY
       |
       v
   COLLECTED
```

An order cannot move to `PLACED` until successful payment verification.

## 7. API and Middleware Design

The Express backend exposes RESTful API endpoints for:

- Menu management.
- Order management.
- Pickup slot management.
- Payment processing.
- Conversation management.
- AI recommendations.

Middleware includes:

- CORS for frontend-backend communication.
- `express.json()` for JSON request parsing.
- `dotenv` for environment configuration.
- Route-not-found middleware for undefined endpoints.
- Centralized error-handling middleware for server errors.

The backend uses appropriate HTTP status codes, including 200, 201, 400, 404 and 500.

## 8. Frontend Architecture

Both applications use React components and TypeScript.

### Student App

React Router provides client-side navigation.

Configured routes:

- `/` — Student Home Page.
- `/ai-recommendations` — AI Recommendations Page.

React hooks:
- `useState` manages application state.
- `useEffect` handles data fetching and side effects.

Async/await is used for communication with backend APIs.

### Management App

The management application provides separate pages for:

- Dashboard.
- Orders.
- Food Availability.
- AI Recommendations.

Components manage the display of order details, menu availability and recommendation history.

## 9. Environment Variables and Security

Sensitive configuration is stored in backend environment variables.

Examples of configuration categories:

- PostgreSQL connection details.
- MongoDB connection URI.
- Razorpay API credentials.
- Gemini API key.

Security practices:

- Secret keys remain on the backend.
- `.env` files are excluded from Git.
- Payment verification is performed on the backend.
- Order amounts are calculated using database prices.
- AI recommendations are validated before being returned to students.

The current Razorpay integration uses Test Mode. Authentication, authorization and additional production security controls remain necessary before deployment.

## 10. Testing and Verification

The following features have been tested locally:

1. PostgreSQL menu retrieval.
2. Order creation and retrieval.
3. Pickup slot capacity management.
4. Food availability updates.
5. Razorpay Test Mode payment order creation and verification.
6. Order status updates through collection.
7. MongoDB connection and CRUD operations.
8. Gemini API food recommendation generation.
9. Saving AI recommendation history in MongoDB.
10. Displaying recommendations in the Student App.
11. Displaying recommendation history in the Management App.
12. React Router navigation.
13. API input validation and HTTP status responses.
14. Route-not-found middleware.
15. Centralized error-handling middleware.
16. Backend and frontend application availability.
17. Git ignore verification for environment files.

## 11. Future Enhancements

- Student and staff authentication.
- Role-based authorization.
- Walk-in order management.
- Integration with the cafe's existing POS software.
- Production Razorpay payment processing.
- Refund and cancellation management.
- Real-time notifications.
- Improved AI recommendations using previous order history.
- AI recommendation integration with the shopping cart.
- Cloud deployment and production monitoring.