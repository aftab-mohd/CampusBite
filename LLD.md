# Low-Level Design (LLD) — CampusBite

## 1. Repository Structure

CampusBite contains two separate frontend applications and one shared backend.

```text
cafe_claude/
│
├── .gitignore
├── PRD.md
├── HLD.md
├── LLD.md
│
├── backend/
│   ├── config/
│   │   ├── db.js
│   │   └── mongodb.js
│   │
│   ├── database/
│   │   └── schema.sql
│   │
│   ├── models/
│   │   ├── Conversation.js
│   │   └── FoodRecommendation.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── conversationRoutes.js
│   │   └── aiRoutes.js
│   │
│   ├── services/
│   │   └── geminiService.js
│   │
│   ├── middleware/
│   │   └── authMiddleware.js
│   │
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
│       ├── components/
│       │   └── FoodCard.tsx
│       ├── pages/
│       │   ├── AIRecommendations.tsx
│       │   └── StudentLogin.tsx
│       ├── utils/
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
        ├── App.tsx
        └── App.css
```

**Note:** This structure shows the main application files. Additional files may exist in the project. `.env` files contain private configuration and must not be committed to GitHub. The actual middleware filename and folder should match the implementation in the repository.

## 2. Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Student Frontend | React, TypeScript, Vite | Student ordering interface |
| Client-side Routing | React Router | Navigation between frontend pages |
| Management Frontend | React, TypeScript, Vite | Cafe management interface |
| Backend | Node.js, Express.js | REST APIs and business logic |
| Relational Database | PostgreSQL | Menu, orders, payments and pickup slots |
| PostgreSQL Driver | pg | PostgreSQL database connectivity |
| NoSQL Database | MongoDB Atlas | Student accounts, conversations and AI recommendations |
| ODM | Mongoose | MongoDB schema modeling and database operations |
| Authentication | JWT | Token-based authentication |
| Password Security | bcryptjs | Password hashing and comparison |
| AI Integration | Google Gemini API | Personalized food recommendations |
| AI SDK | @google/genai | Communication with Gemini |
| Payment Gateway | Razorpay Test Mode | Online payment processing |
| Middleware | CORS, express.json, dotenv | Request handling and configuration |
| Version Control | Git and GitHub | Source code management |

## 3. Backend API Specification

Backend base URL during local development:

`http://localhost:5000`

### 3.1 Authentication APIs

Base path: `/api/auth`

#### POST /api/auth/register

Purpose: Register a new student account.

Request body:

```json
{
  "name": "Student Name",
  "email": "student@example.com",
  "password": "StudentPassword123"
}
```

Processing:

1. Validate the submitted name, email and password.
2. Normalize the email address.
3. Check whether the email is already registered.
4. Hash the password using bcryptjs.
5. Create the student account in MongoDB.
6. Return an appropriate registration response.

#### POST /api/auth/login

Purpose: Authenticate an existing student.

Request body:

```json
{
  "email": "student@example.com",
  "password": "StudentPassword123"
}
```

Processing:

1. Validate the submitted email and password.
2. Find the student account using the email address.
3. Compare the submitted password with the stored password hash.
4. Generate a JWT if authentication succeeds.
5. Return the token and student information.

Successful login response includes:

- Authentication token.
- Student ID.
- Student name.
- Student email.
- Student role.

#### GET /api/auth/test

Purpose: Test an authenticated API request.

The endpoint uses authentication middleware to verify the JWT.

#### GET /api/auth/staff-test

Purpose: Test role-based authorization for staff access.

The endpoint uses authentication and staff-role authorization middleware.

### 3.2 Authentication Middleware

The authentication middleware protects restricted API endpoints.

Responsibilities:

1. Read the Authorization header.
2. Extract the Bearer token.
3. Verify the token using the JWT secret.
4. Identify the authenticated user.
5. Attach the authenticated user information to the request.
6. Allow the request to continue if verification succeeds.
7. Return an authentication error if the token is missing or invalid.

Protected requests use this header:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

The frontend retrieves the token from browser local storage using:

```tsx
const token = localStorage.getItem('campusbite_token');
```

The token is included in the order creation request.

### 3.3 Menu APIs

#### GET /

Purpose: Check whether the backend server is running.

#### GET /api/menu

Purpose: Retrieve all menu items from PostgreSQL.

#### GET /api/menu/:id

Purpose: Retrieve an individual menu item.

#### PATCH /api/menu/:id/availability

Purpose: Update food availability.

Request body:

```json
{
  "availability_status": "UNAVAILABLE"
}
```

Allowed values:

- AVAILABLE
- UNAVAILABLE

### 3.4 Order APIs

#### GET /api/orders

Purpose: Retrieve orders and their associated items.

#### GET /api/orders/:id

Purpose: Retrieve detailed information about a particular order.

#### POST /api/orders

Purpose: Create a student pre-order.

**Authentication:** Requires a valid JWT.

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

Required request header:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

Validation:

- Authentication token must be valid.
- Items must be provided.
- Menu item IDs must be valid.
- Quantities must be positive whole numbers.
- Food items must be available.
- Pickup slot must exist and be open.
- Pickup slot must have remaining capacity.

The backend calculates the order total using database prices.

The authenticated student's MongoDB user ID is associated with the order.

Initial order status: `PENDING_PAYMENT`.

#### PATCH /api/orders/:id/status

Purpose: Update the order preparation status.

Order lifecycle:

```text
PENDING_PAYMENT
       |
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

The backend checks successful payment before allowing an order to move from `PENDING_PAYMENT` to `PLACED`.

### 3.5 Pickup Slot APIs

#### GET /api/pickup-slots

Purpose: Retrieve future open pickup slots with available capacity.

Response includes:

- Slot ID.
- Start time.
- End time.
- Maximum orders.
- Booked orders.
- Remaining orders.

Expired slots and slots without remaining capacity are excluded from the available results.

#### POST /api/pickup-slots

Purpose: Create a pickup slot.

Request body:

```json
{
  "start_at": "2026-12-23T14:00:00+05:30",
  "end_at": "2026-12-23T14:15:00+05:30",
  "max_orders": 10
}
```

Validation:

- Start time must be in the future.
- End time must be after start time.
- Maximum order capacity must be valid.

Each customer order counts as one slot booking, regardless of the number of food items.

### 3.6 Payment APIs

#### POST /api/payments/create-order

Purpose: Create a Razorpay payment order.

Request body:

```json
{
  "order_id": 1
}
```

Processing:

1. Retrieve the CampusBite order from PostgreSQL.
2. Retrieve the associated payment record.
3. Check that the payment is pending.
4. Retrieve the amount from the database.
5. Create a Razorpay order in INR.
6. Save the Razorpay order ID in the payment record.
7. Return the Razorpay order details to the frontend.

#### POST /api/payments/verify

Purpose: Verify the Razorpay payment and update the CampusBite payment record.

The backend receives:

- campusbite_order_id
- razorpay_order_id
- razorpay_payment_id
- razorpay_signature

Processing:

1. Validate the submitted payment information.
2. Generate an HMAC SHA256 signature using the Razorpay secret.
3. Compare the generated signature with the received signature.
4. Retrieve payment details from Razorpay.
5. Check payment order ID, amount, currency and captured status.
6. Update the payment record after successful verification.

After successful verification:

- Payment status becomes `SUCCESS`.
- CampusBite order status can change to `PLACED`.

**Current status:** Payment creation currently encounters a Razorpay HTTP 400 `BAD_REQUEST_ERROR` with the description `Access Denied`. The payment workflow requires further testing after the API credential issue is resolved.

### 3.7 MongoDB Conversation APIs

Base path: `/api/conversations`

#### POST /api/conversations

Purpose: Create a conversation document.

#### GET /api/conversations

Purpose: Retrieve all conversations.

#### GET /api/conversations/:id

Purpose: Retrieve a particular conversation using its MongoDB document ID.

#### PATCH /api/conversations/:id

Purpose: Update conversation information or messages.

#### DELETE /api/conversations/:id

Purpose: Delete a conversation document.

These endpoints demonstrate MongoDB CRUD operations.

### 3.8 AI Recommendation APIs

Base path: `/api/ai`

#### POST /api/ai/recommend

Purpose: Generate food recommendations based on student preferences.

Request body:

```json
{
  "studentName": "Student",
  "preferences": "Vegetarian food with high protein"
}
```

Processing:

1. Validate student name and preferences.
2. Retrieve available menu items from PostgreSQL.
3. Send student preferences and available menu items to Gemini.
4. Generate structured JSON recommendations.
5. Validate the returned recommendations against available menu items.
6. Save recommendation history in MongoDB.
7. Return recommendations to the frontend.

The AI recommends only matching available menu items.

#### GET /api/ai/recommendations

Purpose: Retrieve previously saved AI recommendation records from MongoDB.

The Management App uses this endpoint to display recommendation history.

## 4. Database Design

CampusBite uses PostgreSQL and MongoDB for different data requirements.

### 4.1 PostgreSQL Tables

| Table | Purpose |
|---|---|
| users | Stores relational user information, if used by the database schema |
| menu_items | Stores menu items, prices and availability |
| pickup_slots | Stores pickup schedules and capacity |
| orders | Stores customer order information |
| order_items | Stores individual food items in orders |
| payments | Stores payment information |
| kitchen_load | Stores kitchen workload information |
| order_events | Stores order status history |

Student authentication documents are managed through MongoDB and Mongoose.

### 4.2 PostgreSQL Relationships

- One order can contain multiple order items.
- One order can have a payment record.
- One pickup slot can be associated with multiple orders.
- One menu item can appear in multiple order items.
- One order can have multiple order status events.

Primary keys and foreign keys maintain relational integrity.

SQL JOIN operations are used to retrieve related information from orders, order_items and menu_items.

### 4.3 MongoDB Collections

#### Student User Collection

Purpose: Store student authentication information.

Typical fields:

- name
- email
- password (hashed)
- role
- createdAt
- updatedAt

Passwords are stored as hashes, not plain text.

#### Conversations Collection

Model: `Conversation.js`

Fields:

- studentName
- messages
  - role
  - content
- createdAt
- updatedAt

Messages support two roles:

- user
- assistant

#### FoodRecommendations Collection

Model: `FoodRecommendation.js`

Fields:

- studentName
- preferences
- recommendedFoods
- explanation
- createdAt
- updatedAt

Mongoose schemas define document structures and validation rules.

## 5. Order and Payment Data Models

### Order

Important fields:

- id
- order_number
- user_id
- mongo_user_id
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

## 6. AI Integration and Prompt Engineering

CampusBite integrates Google's Gemini API to generate food recommendations.

Service file:

`backend/services/geminiService.js`

The AI service receives:

- Student food preferences.
- Available menu items retrieved from PostgreSQL.

### Prompt Engineering Rules

The prompt instructs Gemini to:

1. Recommend only foods from the supplied menu.
2. Recommend only available food items.
3. Consider vegetarian and non-vegetarian preferences.
4. Avoid inventing food names and prices.
5. Return up to three suitable recommendations.
6. Explain why each recommendation is suitable.

### Structured Output

The Gemini API is configured to return JSON.

Example response:

```json
{
  "recommendations": [
    {
      "item_name": "Paneer Tikka Rice Bowl",
      "reason": "A suitable vegetarian option."
    }
  ],
  "message": "Here are some suitable food recommendations."
}
```

The backend parses the JSON and checks recommended food names against the available PostgreSQL menu before returning the results.

## 7. Frontend Design

### 7.1 Student Application

Main responsibilities:

- Student registration and login.
- Store the authentication token after successful login.
- Fetch and display menu items.
- Organize menu items by categories.
- Add and remove cart items.
- Calculate cart totals.
- Fetch available pickup slots.
- Submit authenticated pre-orders.
- Create payment orders.
- Open Razorpay Checkout.
- Submit payment verification information.
- Display order confirmation after successful payment.
- Collect student preferences for AI recommendations.
- Display Gemini-generated recommendations.

### Client-side Routing

React Router is used for navigation.

Configured routes:

| Route | Page |
|---|---|
| `/` | Student Home Page |
| `/login` | Student Login Page |
| `/ai-recommendations` | AI Recommendations Page |

`Routes`, `Route` and `Link` provide client-side navigation.

### React Concepts Used

- Components and component composition.
- Props for passing data between components.
- `useState` for managing application state.
- `useEffect` for loading data and handling side effects.
- Async/await for API requests.
- Conditional rendering for loading, error and success states.
- Local storage for retaining the authentication token in the browser.

### 7.2 Management Application

Main responsibilities:

- Display dashboard statistics.
- Fetch and display orders.
- View order details.
- Display pickup schedules.
- Accept orders.
- Update order preparation status.
- Mark orders as ready and collected.
- Manage food availability.
- Display saved AI recommendation history.

## 8. Middleware and Error Handling

The Express backend uses middleware to process incoming requests and handle errors.

### Middleware Used

- `cors()` — allows communication between frontend applications and the backend.
- `express.json()` — parses incoming JSON request bodies.
- `dotenv` — loads environment variables.
- Authentication middleware — verifies JWT tokens for protected endpoints.
- Authorization middleware — checks user roles where required.
- Route-not-found middleware — returns HTTP 404 for undefined routes.
- Centralized error-handling middleware — handles errors passed to Express error handling.

### HTTP Status Codes

| Status Code | Meaning | Example |
|---|---|---|
| 200 | OK | Successful GET or update |
| 201 | Created | Resource created |
| 400 | Bad Request | Invalid input or rejected request |
| 401 | Unauthorized | Missing or invalid authentication token |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Order or menu item not found |
| 500 | Internal Server Error | Unexpected server error |

The frontend displays appropriate error messages when API requests fail.

## 9. JavaScript Concepts Used

The project and related practical exercises cover:

- Async/await for asynchronous API requests.
- Promises for handling asynchronous operations.
- Callbacks and their differences from promises.
- Closures for retaining access to variables.
- Event loop and asynchronous execution.
- Hoisting and JavaScript execution behavior.
- Array methods such as map, filter and reduce.
- JSON parsing and serialization.
- Error handling using try/catch/finally.

These concepts help explain how JavaScript handles asynchronous frontend and backend operations.

## 10. Security Considerations

- Database credentials are stored in environment variables.
- MongoDB connection URI is stored in backend environment variables.
- JWT secret is stored in backend environment variables.
- Razorpay credentials are stored in backend environment variables.
- Gemini API keys are stored in backend environment variables.
- `.env` files are excluded from Git.
- Passwords are hashed using bcryptjs.
- JWT tokens are used to authenticate protected requests.
- Secret keys are never included in frontend code.
- Backend calculates order amounts using database prices.
- Payment verification is performed on the backend.
- PostgreSQL transactions protect order creation and pickup slot capacity checks.

Additional security controls, including production HTTPS, secure token lifecycle management, comprehensive staff authorization and production monitoring, should be reviewed before deployment.

## 11. Testing and Verification

The following features have been implemented and tested locally to varying degrees:

1. Retrieving menu items from PostgreSQL.
2. Retrieving individual menu items.
3. Updating food availability.
4. Creating student pre-orders.
5. Saving orders and order items in PostgreSQL.
6. Checking pickup slot availability and capacity.
7. Creating pickup slots.
8. Connecting to MongoDB Atlas.
9. Student registration and login.
10. Password hashing and password comparison.
11. JWT generation and authentication.
12. Protected order creation using JWT authentication.
13. Gemini API food recommendation functionality.
14. Saving AI recommendation history in MongoDB.
15. React Router navigation.
16. Backend and frontend application startup.

The following areas require additional successful end-to-end verification:

1. Razorpay Test Mode payment-order creation.
2. Razorpay Checkout payment completion.
3. Payment signature and payment status verification.
4. Complete order confirmation after successful payment.
5. Complete staff order workflow.
6. Management application authorization and access control.
7. Full end-to-end testing across both applications.
8. Automated backend and frontend testing.

**Current payment issue:** Razorpay payment-order creation currently returns HTTP 400 with `BAD_REQUEST_ERROR: Access Denied`. Therefore, successful payment processing must not be considered fully tested yet.

## 12. Future Improvements

- Staff login and complete role-based authorization in the Management App.
- Walk-in order management.
- Integration with the cafe's existing POS software.
- Production payment processing.
- Refund and cancellation management.
- Email and SMS notifications.
- Improved AI recommendations using order history.
- AI recommendation buttons connected directly to the cart.
- Cloud deployment and production monitoring.
- Automated backend and frontend testing.
- Improved application security and monitoring.
