# High-Level Design (HLD) — CampusBite

## 1. Project Overview

CampusBite is a university cafe pre-order web application that allows students to register, log in, browse the cafe menu, place food orders in advance, select pickup slots, and pay online.

The cafe staff use a separate management application to view orders, manage food availability, and update order preparation status.

CampusBite also integrates Google's Gemini API to provide AI-powered food recommendations based on student preferences.

The system aims to reduce waiting time during college lunch breaks, simplify advance food ordering, and improve cafe order management.

## 2. System Architecture

CampusBite follows a client-server architecture consisting of two separate React applications, one Node.js backend, a PostgreSQL database, and a MongoDB database.

```text
+---------------------------+     +---------------------------+
|       Student App         |     |     Management App        |
|    React + TypeScript     |     |    React + TypeScript     |
|                           |     |                           |
| Registration and Login    |     | Dashboard                 |
| Menu and Cart             |     | Order Management          |
| Pickup Slot Selection     |     | Food Availability         |
| Online Payment             |     | AI Recommendation History |
| AI Recommendations       |     |                           |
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
                 |                         |
                 | Authentication (JWT)   |
                 | Order Management        |
                 | Payment Processing      |
                 | AI Recommendation APIs |
                 +------------+------------+
                              |
             +----------------+----------------+
             |                                 |
    +--------v---------+              +--------v---------+
    |   PostgreSQL     |              |     MongoDB      |
    |                  |              |                  |
    | Menu Items       |              | Student Users    |
    | Orders           |              | Conversations    |
    | Order Items      |              | Food             |
    | Payments         |              | Recommendations  |
    | Pickup Slots     |              |                  |
    | Order Events     |              |                  |
    | Kitchen Load     |              |                  |
    +------------------+              +------------------+

                              |
                 +------------v------------+
                 |        Razorpay         |
                 |     Payment Gateway     |
                 |       Test Mode         |
                 +------------------------+

                              |
                 +------------v------------+
                 |        Gemini API       |
                 |   AI Food Recommendations|
                 +------------------------+
```

## 3. Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Student Frontend | React, TypeScript, Vite | Student ordering interface |
| Client-side Routing | React Router | Navigation between student pages |
| Management Frontend | React, TypeScript, Vite | Cafe management interface |
| Backend | Node.js, Express.js | REST APIs and business logic |
| Relational Database | PostgreSQL | Menu, orders, payments and pickup slots |
| Database Driver | pg | PostgreSQL connectivity |
| NoSQL Database | MongoDB Atlas | Student accounts, conversations and recommendation storage |
| ODM | Mongoose | MongoDB schema modeling and operations |
| Authentication | JWT, bcryptjs | Token-based authentication and password hashing |
| AI Service | Google Gemini API | Personalized food recommendations |
| AI SDK | @google/genai | Gemini API integration |
| Payment Gateway | Razorpay | Online payment processing |
| Middleware | CORS, express.json, dotenv | Request processing and configuration |
| Version Control | Git and GitHub | Source code management |

## 4. Application Modules

### A. Student Application (`frontend/`)

Responsibilities:

- Allows students to register and log in.
- Stores the authentication token after successful login.
- Displays the cafe menu containing 58 food items.
- Organizes menu items into categories.
- Displays food prices, descriptions and preparation times.
- Shows food availability.
- Allows students to add items to their cart and change quantities.
- Displays available pickup slots.
- Creates pre-orders through the backend.
- Sends JWT authentication tokens with protected requests.
- Opens Razorpay Checkout for payment.
- Displays order confirmation after successful payment verification.
- Collects student preferences for AI recommendations.
- Displays Gemini-generated food recommendations.
- Provides navigation between the home page, login and AI recommendations pages.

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
- Handles student registration and login.
- Hashes student passwords using bcryptjs.
- Generates and verifies JWT authentication tokens.
- Protects restricted API endpoints using authentication middleware.
- Checks user roles where role-based authorization is required.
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

- `menu_items`
- `pickup_slots`
- `orders`
- `order_items`
- `payments`
- `kitchen_load`
- `order_events`

The database manages relationships using primary keys, foreign keys, unique constraints and other database constraints.

### E. MongoDB Database

MongoDB Atlas stores document-oriented application data.

Main collections:

- Student user documents.
- `conversations`
- `foodrecommendations`

Mongoose models define document structures and validation rules.

MongoDB is used for student authentication data, conversation messages and AI recommendation history.

### F. Authentication and Authorization

CampusBite uses JWT-based authentication for student accounts.

Authentication workflow:

1. Student registers with their name, email and password.
2. Backend validates the registration information.
3. Password is hashed using bcryptjs.
4. Student account is saved in MongoDB.
5. Student logs in using their registered email and password.
6. Backend compares the submitted password with the stored password hash.
7. Backend generates a JWT after successful login.
8. Student App stores the token in browser local storage.
9. Protected API requests include the token in the Authorization header.
10. Backend middleware verifies the token before allowing access to protected routes.

The order creation endpoint requires authentication.

### G. Payment Gateway

Razorpay is integrated in Test Mode.

Intended payment workflow:

1. Student submits a pre-order.
2. Backend creates a CampusBite order with `PENDING_PAYMENT` status.
3. Backend creates a Razorpay payment order.
4. Student App opens Razorpay Checkout.
5. Student completes the test payment.
6. Backend verifies the payment signature and payment details.
7. Payment status changes to `SUCCESS`.
8. CampusBite order status changes to `PLACED`.

**Current implementation status:** Razorpay integration and payment verification logic are present. However, the payment-order creation request currently returns HTTP 400 with `BAD_REQUEST_ERROR: Access Denied`. The complete payment workflow is therefore not yet verified successfully.

### H. Gemini AI Integration

Google Gemini API provides food recommendations based on student preferences.

AI workflow:

1. Student enters their name and food preferences.
2. Student App sends the request to the backend.
3. Backend retrieves available menu items from PostgreSQL.
4. Backend sends student preferences and menu information to Gemini.
5. Gemini generates structured JSON recommendations.
6. Backend validates the recommended food names against the available menu.
7. Backend saves recommendation history in MongoDB.
8. Student App displays the recommendations.
9. Management App retrieves and displays saved recommendation history.

## 5. Key Data Flows

### Flow 1: Student Registration and Login

1. Student opens the Student App.
2. Student navigates to the registration or login page.
3. Student submits their account information.
4. Backend validates the request.
5. Password is hashed and stored in MongoDB during registration.
6. During login, backend verifies the password.
7. Backend generates a JWT.
8. Student App stores the token.
9. The student can now access protected functionality.

### Flow 2: Loading the Menu

1. Student opens the Student App.
2. React requests `GET /api/menu`.
3. Backend retrieves menu items from PostgreSQL.
4. Backend returns menu data as JSON.
5. Student App displays available dishes.

### Flow 3: Placing a Pre-Order

1. Student selects food items.
2. Student adds items to the cart.
3. Student selects an available pickup slot.
4. Student submits the order.
5. Student App sends the JWT with the order request.
6. Authentication middleware verifies the token.
7. Backend validates menu items and pickup slot.
8. Backend checks slot capacity.
9. Backend calculates the total amount.
10. Backend saves the order and order items in PostgreSQL.
11. Backend creates a pending payment record.
12. Student proceeds to payment processing.

### Flow 4: Payment Verification

1. Backend attempts to create a Razorpay payment order.
2. Razorpay Checkout opens after successful payment-order creation.
3. Student completes the payment.
4. Frontend sends payment details to the backend.
5. Backend verifies the payment signature.
6. Backend checks the payment details with Razorpay.
7. Backend updates the payment record.
8. Order status changes to `PLACED` after successful verification.

### Flow 5: Order Management

1. Management App requests orders from the backend.
2. Backend retrieves orders and associated items from PostgreSQL.
3. Staff views incoming orders.
4. Staff accepts an order.
5. Staff updates preparation status.
6. Staff marks the order as ready.
7. Staff marks the order as collected.
8. Backend stores status history in PostgreSQL.

### Flow 6: AI Food Recommendations

1. Student enters their name and food preferences.
2. Student App sends a POST request to `/api/ai/recommend`.
3. Backend validates the request.
4. Backend retrieves available menu items from PostgreSQL.
5. Gemini receives a structured prompt containing preferences and available menu information.
6. Gemini returns JSON recommendations.
7. Backend validates recommendations against available food items.
8. Backend stores the recommendation record in MongoDB.
9. Student App displays the recommendations.

### Flow 7: MongoDB Conversation Management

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

- Student registration and login.
- Authentication and authorization.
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
- JWT authentication middleware for protected endpoints.
- Role-based authorization middleware where required.
- Route-not-found middleware for undefined endpoints.
- Centralized error-handling middleware for server errors.

The backend uses appropriate HTTP status codes, including 200, 201, 400, 401, 403, 404 and 500.

## 8. Frontend Architecture

Both applications use React components and TypeScript.

### Student App

React Router provides client-side navigation.

Configured routes:

- `/` — Student Home Page.
- `/login` — Student Login Page.
- `/ai-recommendations` — AI Recommendations Page.

React hooks:

- `useState` manages application state.
- `useEffect` handles data fetching and side effects.

Async/await is used for communication with backend APIs.

Authentication tokens are stored in local storage and included in protected API requests.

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
- JWT secret.
- Razorpay API credentials.
- Gemini API key.

Security practices:

- Passwords are hashed using bcryptjs.
- JWT tokens are used to authenticate protected requests.
- Secret keys remain on the backend.
- `.env` files are excluded from Git.
- Payment verification is performed on the backend.
- Order amounts are calculated using database prices.
- AI recommendations are validated before being returned to students.
- Restricted API endpoints use authentication middleware.

Additional security controls, including production HTTPS, stronger session management and comprehensive staff authorization, should be reviewed before deployment.

## 10. Testing and Verification

The following functionality has been implemented and tested locally to varying degrees:

1. PostgreSQL menu retrieval.
2. Menu item availability updates.
3. Order creation and retrieval.
4. Pickup slot creation and retrieval.
5. Pickup slot capacity management.
6. MongoDB connection.
7. Student registration and login.
8. Password hashing and JWT generation.
9. Protected order creation using JWT authentication.
10. Gemini API food recommendation functionality.
11. Saving AI recommendation history in MongoDB.
12. React Router navigation.
13. Backend and frontend application startup.

The following areas still require successful end-to-end verification:

1. Razorpay Test Mode payment-order creation.
2. Razorpay Checkout payment completion.
3. Payment signature and payment status verification.
4. Complete order confirmation after successful payment.
5. Complete staff order workflow.
6. Management application authorization and access control.
7. Full end-to-end testing across both applications.

## 11. Future Enhancements

- Staff login and complete role-based authorization in the Management App.
- Walk-in order management.
- Integration with the cafe's existing POS software.
- Production Razorpay payment processing.
- Refund and cancellation management.
- Real-time notifications.
- Improved AI recommendations using previous order history.
- AI recommendation integration with the shopping cart.
- Cloud deployment and production monitoring.
- Automated testing and improved application security.
