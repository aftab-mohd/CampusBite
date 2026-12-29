# High-Level Design (HLD) — CampusBite

**Document Status:** Updated 29 December 2026

## 1. Overview

CampusBite is a university cafe pre-ordering system designed to reduce waiting time during busy lunch hours.

The system allows students to browse the cafe menu, add food items to their cart, select pickup slots, place orders, make online payments and receive AI-powered food recommendations.

CampusBite uses a client-server architecture consisting of two separate React applications, a shared Node.js/Express backend, PostgreSQL, MongoDB Atlas and external services.

The system is divided into the following major components:

1. Student Application
2. Management Application
3. Backend API
4. PostgreSQL Database
5. MongoDB Atlas Database
6. External Services

The main objective is to provide a convenient pre-ordering experience for students and an efficient order-management system for cafe staff.

---

## 2. System Architecture

CampusBite follows a three-tier client-server architecture.

The architecture contains:

- Presentation Layer
- Application Layer
- Data Layer

Both frontend applications communicate with the shared backend through HTTP requests and JSON responses.

### 2.1 High-Level Architecture Diagram

```text
+--------------------------+       +---------------------------+
|       Student App        |       |      Management App       |
|        React + TS        |       |        React + TS         |
|                          |       |                           |
| Login / Registration     |       | Staff Login               |
| Menu / Cart              |       | Dashboard / Orders        |
| Pickup Slots             |       | Order Status              |
| Online Payment           |       | Food Availability         |
| AI Recommendations       |       | AI Recommendation History |
+-------------+------------+       +-------------+-------------+
              |                                  |
              +---------------+------------------+
                              |
                         HTTP / JSON
                              |
                  +-----------v-----------+
                  |    Express Backend    |
                  |       Node.js         |
                  |                       |
                  | Authentication        |
                  | Menu Management       |
                  | Order Management      |
                  | Pickup Slots          |
                  | Payment Processing    |
                  | AI Recommendations    |
                  | Conversation Handling |
                  | Security Middleware   |
                  +----+-------------+----+
                       |             |
              +--------v----+  +-----v-----------+
              | PostgreSQL  |  | MongoDB Atlas   |
              |             |  |                 |
              | Menu        |  | Student Users   |
              | Orders      |  | Conversations   |
              | Order Items |  | Recommendations |
              | Payments    |  |                 |
              | Pickup Slots|  +-----------------+
              +-------------+

                  Backend Integrations
                  +-------------------+
                  | Razorpay Test Mode|
                  | Gemini API        |
                  +-------------------+
```

### 2.2 Architecture Description

**Student Application**

Provides the student-facing interface for food ordering and payment.

**Management Application**

Provides the staff-facing interface for managing incoming orders and food availability.

**Backend API**

Acts as the central communication layer between both frontend applications, databases and external services.

**PostgreSQL**

Stores structured transactional information related to menu items, orders, order items, pickup slots and payment records.

**MongoDB Atlas**

Stores document-based information such as student accounts, conversations and AI recommendation history.

**External Services**

- Razorpay handles online payment processing.
- Gemini API generates AI-powered food recommendations.

---

## 3. Architectural Layers

### 3.1 Presentation Layer

The presentation layer contains two independent React applications.

#### Student Application

Main responsibilities:

- Student registration and login.
- Displaying the cafe menu.
- Viewing food details and prices.
- Adding and removing cart items.
- Selecting pickup slots.
- Placing orders.
- Making online payments.
- Receiving AI food recommendations.
- Viewing order information.

#### Management Application

Main responsibilities:

- Staff authentication.
- Viewing incoming orders.
- Monitoring order information.
- Updating order statuses.
- Managing food availability.
- Viewing AI recommendation history.

The two applications are maintained separately but communicate with the same backend.

### 3.2 Application Layer

The application layer contains the Node.js and Express.js backend.

It handles all business logic and API requests.

Main responsibilities:

- Authentication and authorization.
- Menu retrieval and management.
- Order creation and processing.
- Pickup-slot validation.
- Payment order creation and verification.
- AI recommendation generation.
- Conversation management.
- Input sanitization.
- Rate limiting.
- Error handling.

### 3.3 Data Layer

The data layer contains two databases.

**PostgreSQL**

Used for structured application data and transactional operations.

**MongoDB Atlas**

Used for document-based data such as user information, AI conversations and recommendation history.

---

## 4. Student Application

The Student Application is developed using React, TypeScript and Vite.

It provides the main interface through which students interact with CampusBite.

### 4.1 Main Modules

**Authentication Module**

Allows students to register and log in.

JWT authentication is used to identify authenticated users.

**Menu Module**

Displays food items with:

- Food name.
- Description.
- Price.
- Category.
- Vegetarian or non-vegetarian classification.
- Availability.

**Cart Module**

Allows students to:

- Add food items.
- Remove food items.
- Change quantities.
- View the order total.

**Pickup Slot Module**

Displays available pickup slots and allows students to select a suitable time.

**Order Module**

Sends the selected food items and pickup slot to the backend to create an order.

**Payment Module**

Integrates Razorpay checkout to process online payments.

**AI Recommendation Module**

Allows students to enter their preferences and receive food recommendations generated through Gemini.

### 4.2 Student Application Flow

```text
Student
   |
   v
Open Student Application
   |
   v
Register / Login
   |
   v
Browse Menu
   |
   v
Add Items to Cart
   |
   v
Select Pickup Slot
   |
   v
Confirm Order
   |
   v
Create Pending Order
   |
   v
Razorpay Payment
   |
   v
Backend Payment Verification
   |
   v
Order Placed
   |
   v
View Order Information
   |
   v
Collect Food
```

---

## 5. Management Application

The Management Application is a separate React and TypeScript application.

It is designed for cafe staff to manage daily ordering operations.

### 5.1 Main Modules

**Staff Authentication**

Allows authorized staff members to log in.

**Management Dashboard**

Displays order information and helps staff monitor cafe operations.

**Order Management**

Allows staff to:

- View incoming orders.
- View order details.
- Accept orders.
- Update preparation status.
- Mark orders as ready.
- Update collection status.

**Food Availability Management**

Allows staff to update whether menu items are available or unavailable.

**AI Recommendation History**

Provides access to stored AI recommendation information where available.

### 5.2 Management Application Flow

```text
Cafe Staff
    |
    v
Open Management Application
    |
    v
Staff Login
    |
    v
Management Dashboard
    |
    v
View Incoming Orders
    |
    v
Accept Order
    |
    v
Update Order Status
    |
    v
Prepare Food
    |
    v
Mark Order Ready
    |
    v
Student Collects Order
    |
    v
Update Order as Collected
```

Management operations must be protected by backend authentication and staff-role authorization.

---

## 6. Backend Architecture

The backend is developed using Node.js and Express.js.

It acts as the central communication layer for both frontend applications.

The backend runs locally on port `5000`.

### 6.1 Backend Modules

**Authentication Module**

Responsible for:

- Student registration.
- User login.
- Password verification.
- JWT token generation.
- Authentication checks.
- Role-based authorization.

**Menu Module**

Responsible for:

- Retrieving menu items.
- Retrieving individual food items.
- Updating food availability.

**Order Module**

Responsible for:

- Creating orders.
- Validating menu items.
- Calculating order totals.
- Retrieving order information.
- Updating order statuses.

**Pickup Slot Module**

Responsible for:

- Retrieving available pickup slots.
- Creating pickup slots.
- Checking slot capacity.
- Preventing selection of full or past slots.

**Payment Module**

Responsible for:

- Creating Razorpay orders.
- Receiving payment details.
- Verifying payment signatures.
- Updating payment and order status.

**AI Module**

Responsible for:

- Receiving student preferences.
- Retrieving relevant menu information.
- Sending prompts to Gemini.
- Processing AI responses.
- Validating recommendations.
- Returning recommendations to the frontend.

**Conversation Module**

Responsible for:

- Creating AI conversations.
- Retrieving conversation information.
- Maintaining conversation history.
- Storing recommendation-related information.

### 6.2 Backend Communication Flow

```text
Frontend Request
       |
       v
Express Server
       |
       v
Middleware Processing
       |
       v
Authentication / Authorization
       |
       v
API Route
       |
       v
Business Logic
       |
       +------------------+
       |                  |
       v                  v
PostgreSQL            MongoDB Atlas
       |                  |
       +--------+---------+
                |
                v
        Backend Response
                |
                v
         JSON Response
                |
                v
         Frontend Display
```

The exact database used depends on the operation being performed.

---

## 7. Database Architecture

CampusBite uses PostgreSQL and MongoDB Atlas for data storage.

Each database has a separate responsibility.

### 7.1 PostgreSQL Database

PostgreSQL stores structured and transactional application information.

Database name:

```text
campusbite
```

Main data areas include:

**Menu Information**

Stores food item details, prices, categories and availability.

**Order Information**

Stores student orders, selected pickup slots, order totals and order statuses.

**Order Items**

Stores the individual food items associated with each order, including quantities and price information.

**Pickup Slots**

Stores pickup time ranges and maximum order capacity.

**Payment Information**

Stores payment-related information required for order processing.

### 7.2 MongoDB Atlas

MongoDB Atlas stores document-oriented information.

Main data areas include:

**Student Users**

Stores student account information and authentication-related data.

**Conversations**

Stores AI conversation information and message history.

**Food Recommendations**

Stores recommendation history and related information.

### 7.3 Database Selection

PostgreSQL is used for transactional data because orders, menu items and pickup slots have structured relationships.

MongoDB is used for flexible document-based data such as conversations and recommendation history.

This separation allows each database to handle the type of information it is best suited for.

---

## 8. External Service Integrations

CampusBite integrates two external services.

### 8.1 Razorpay Payment Gateway

Razorpay is used to process online payments.

The application currently uses Razorpay Test Mode.

**Payment Flow**

1. Student confirms the order.
2. Backend creates a pending order.
3. Backend creates a Razorpay order.
4. Frontend opens Razorpay checkout.
5. Student completes the payment.
6. Frontend sends payment information to the backend.
7. Backend verifies the payment signature.
8. Backend updates the order after successful verification.

The backend is responsible for verifying payment information.

The frontend alone cannot mark a payment as successful.

### 8.2 Gemini AI Integration

Gemini API is used to generate personalized food recommendations.

**AI Recommendation Flow**

1. Student enters food preferences.
2. Frontend sends the preferences to the backend.
3. Backend retrieves relevant menu information.
4. Backend prepares a prompt.
5. Prompt is sent to Gemini.
6. Gemini generates recommendations.
7. Backend validates the response.
8. Recommendations are returned to the frontend.

The AI recommendation system follows rules such as:

- Recommend only items available in the supplied menu.
- Respect vegetarian and non-vegetarian preferences.
- Avoid invented food item names.
- Avoid invented prices.
- Return a limited number of recommendations.
- Follow the expected structured response format.

AI responses are validated before being displayed.

---

## 9. API Communication Design

Both frontend applications communicate with the backend through REST-style HTTP APIs.

The API base URL during local development is:

```text
http://localhost:5000
```

### 9.1 Authentication APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/auth/register | Student registration |
| POST | /api/auth/login | User login |
| GET | /api/auth/test | Authentication test |
| GET | /api/auth/staff-test | Staff authentication test |

### 9.2 Menu APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/menu | Retrieve menu |
| GET | /api/menu/:id | Retrieve a specific item |
| PATCH | /api/menu/:id/availability | Update availability |

### 9.3 Order APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/orders | Retrieve orders |
| GET | /api/orders/:id | Retrieve a specific order |
| POST | /api/orders | Create an order |
| PATCH | /api/orders/:id/status | Update order status |

### 9.4 Pickup Slot APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/pickup-slots | Retrieve pickup slots |
| POST | /api/pickup-slots | Create pickup slot |

### 9.5 Payment APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/payments/create-order | Create payment order |
| POST | /api/payments/verify | Verify payment |

### 9.6 AI APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/ai/recommend | Generate recommendations |
| GET | /api/ai/recommendations | Retrieve recommendation history |

### 9.7 Conversation APIs

The conversation routes provide operations for creating and retrieving AI conversation information.

All API responses are exchanged in JSON format.

---

## 10. Order Lifecycle Architecture

The order management process follows a defined status lifecycle.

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

### Order Lifecycle Description

**PENDING_PAYMENT**

The order has been created but payment has not yet been verified.

**PLACED**

The payment has been successfully verified and the order is placed.

**ACCEPTED**

Cafe staff accepts the order.

**PREPARING**

The cafe starts preparing the food.

**READY**

The food is ready for collection.

**COLLECTED**

The student has collected the order.

This lifecycle provides a structured way to manage orders from payment through collection.

---

## 11. Security Architecture

Security is an important part of CampusBite.

The backend uses multiple security mechanisms.

### 11.1 Authentication

JWT authentication is used to identify authenticated users.

### 11.2 Password Hashing

Passwords are hashed using bcryptjs before being stored.

### 11.3 Role-Based Authorization

The application distinguishes between student and staff roles.

Backend authorization checks should ensure that users can access only the operations permitted for their roles.

### 11.4 Input Sanitization

The backend uses `sanitize-html` to remove unsafe HTML content from incoming user input.

This helps reduce the risk of HTML and script injection.

### 11.5 Rate Limiting

The backend uses `express-rate-limit` to limit repeated requests to authentication endpoints.

The configured authentication limiter uses a 15-minute window and a maximum of 10 requests.

### 11.6 Payment Security

Razorpay payment signatures are verified on the backend.

Sensitive payment credentials are stored in environment variables.

### 11.7 AI Response Validation

AI-generated recommendations are validated before being returned to the frontend.

The backend checks the recommendation format and verifies that recommended items match the supplied menu.

### 11.8 Environment Variable Protection

Sensitive information such as database credentials, API keys and JWT secrets is stored in environment variables.

These values must not be exposed in frontend source code or committed to GitHub.

---

## 12. JavaScript and React Architecture Concepts

CampusBite demonstrates important JavaScript and React concepts.

### 12.1 Reusable Components

The frontend uses reusable React components such as `FoodCard`.

This improves maintainability and reduces repeated code.

### 12.2 Closures

A closure-based cart action counter is implemented in a separate utility file.

It maintains a counter value between function calls.

The counter is integrated with React using `useRef` and `useState`.

### 12.3 Event Loop

The JavaScript concepts demonstration explains how synchronous and asynchronous tasks are executed.

It includes the call stack, microtask queue and callback queue.

### 12.4 Hoisting

The demonstration explains how JavaScript handles variable and function declarations.

### 12.5 Promises and Callbacks

The frontend demonstrates asynchronous programming using callbacks, promises and async/await.

These concepts are important for handling API requests and other asynchronous operations.

---

## 13. Testing and Continuous Integration

CampusBite includes automated backend tests and a GitHub Actions workflow.

### 13.1 Backend Tests

The project uses the built-in Node.js test runner.

The backend test command is:

```powershell
npm test
```

Two main test files are maintained:

```text
tests/
├── aiEvaluation.test.js
└── sanitizeInput.test.js
```

### 13.2 AI Evaluation Testing

The AI evaluation tests verify:

- Vegetarian recommendation validation.
- Non-vegetarian preference validation.
- Food availability validation.
- Rejection of invented food names.
- Recommendation count limits.
- Invalid AI response format handling.

### 13.3 Input Sanitization Testing

The sanitization tests verify:

- Removal of unsafe HTML and script tags.
- Sanitization of nested objects and arrays.

### 13.4 Confirmed Test Results

The latest confirmed local backend test execution produced:

```text
Total Tests: 9
Passed: 9
Failed: 0
```

These results confirm that the current AI evaluation and input sanitization test cases passed locally.

### 13.5 Frontend Build Testing

The frontend production build was successfully tested using:

```powershell
npm run build
```

### 13.6 GitHub Actions

The project contains a GitHub Actions workflow at:

```text
.github/workflows/backend-ci.yml
```

The workflow provides automated backend checks, including dependency installation and syntax checking.

The local backend test suite is available through `npm test`. Execution of these tests within the CI workflow should be verified separately.

---

## 14. Deployment Architecture

CampusBite can be deployed using separate hosting environments.

### 14.1 Frontend Deployment

The Student Application and Management Application can be deployed independently.

Both applications communicate with the deployed backend through the configured API URL.

### 14.2 Backend Deployment

The Express backend can be hosted on a Node.js-compatible server.

The backend requires access to PostgreSQL, MongoDB Atlas and the external services.

### 14.3 Database Deployment

PostgreSQL stores transactional data.

MongoDB Atlas provides cloud-based document storage.

### 14.4 External Services

The deployed backend communicates with:

- Razorpay for payment processing.
- Gemini API for AI recommendations.

### 14.5 Production Requirements

Before production deployment, the following should be configured and verified:

- Production environment variables.
- Secure database connections.
- HTTPS.
- JWT authentication.
- Staff-role authorization.
- Payment verification.
- API error handling.
- Frontend and backend URLs.
- Automated testing.
- Logging and monitoring.

Razorpay Test Mode must be replaced with properly configured live credentials before accepting real payments.

---

## 15. Scalability and Future Enhancements

CampusBite is designed with separate frontend applications and a shared backend, allowing individual components to be improved independently.

Future improvements include:

1. Real-time order updates using WebSockets.
2. More accurate food preparation time estimation.
3. Student order history.
4. Order cancellation and refund handling.
5. Advanced AI recommendations based on previous orders.
6. Sales and order analytics for cafe staff.
7. Automated notifications when orders are ready.
8. Improved monitoring and logging.
9. More comprehensive integration and end-to-end tests.
10. Better handling of peak-hour order traffic.

These enhancements can improve the performance, usability and scalability of the system.

---

## 16. Conclusion

CampusBite is a university cafe pre-ordering system designed to improve the food ordering experience for students and simplify cafe operations.

The system follows a client-server architecture with two independent React applications connected to a shared Node.js and Express backend.

PostgreSQL is used for structured transactional data, while MongoDB Atlas is used for document-based information such as conversations and recommendation history.

The integration of Gemini AI provides personalized food recommendations, and Razorpay supports online payment processing.

The architecture also incorporates JWT authentication, password hashing, role-based authorization, input sanitization, rate limiting and automated backend testing.

By separating the student application, management application, backend services and database responsibilities, CampusBite provides a modular foundation that can be maintained and extended in future versions.