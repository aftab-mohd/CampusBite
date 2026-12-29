# Low-Level Design (LLD) — CampusBite

## 1. Project Overview

CampusBite is a university cafe pre-ordering system designed to reduce waiting time during busy lunch hours.

The application allows students to browse the cafe menu, add food items to their cart, select pickup slots, place orders and make online payments. Students can also receive AI-powered food recommendations based on their preferences.

The project contains two separate frontend applications connected to a shared backend:

1. **Student Application:** Used by students to browse food, place orders, make payments and receive AI recommendations.
2. **Management Application:** Used by cafe staff to view orders, manage food availability and update order preparation statuses.
3. **Shared Backend:** Handles APIs, authentication, business logic, database operations, AI integration and payment processing.

## 2. Repository Structure

The following structure shows the main application files and important project folders.

```text
cafe_claude/
│
├── .gitignore
├── PRD.md
├── HLD.md
├── LLD.md
│
├── .github/
│   └── workflows/
│       └── backend-ci.yml
│
├── tests/
│   └── sanitizeInput.test.js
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
│   │   ├── authMiddleware.js
│   │   └── sanitizeInput.js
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
│       │   └── cartCounter.ts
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

**Note:** This is a representative structure, not an exhaustive listing of every file. Additional files may exist. The actual repository structure should be treated as the source of truth. Environment files contain private configuration and must not be committed to GitHub.

## 3. Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Student Frontend | React, TypeScript, Vite | Student ordering interface |
| Management Frontend | React, TypeScript, Vite | Cafe management interface |
| Routing | React Router | Navigation between student pages |
| Backend | Node.js, Express.js | REST APIs and business logic |
| Relational Database | PostgreSQL | Menu, orders, payments and pickup slots |
| PostgreSQL Driver | pg | Database connectivity |
| NoSQL Database | MongoDB Atlas | Student accounts, conversations and recommendations |
| ODM | Mongoose | MongoDB schemas and database operations |
| Authentication | JSON Web Token (JWT) | Token-based authentication |
| Password Security | bcryptjs | Password hashing and comparison |
| AI Integration | Google Gemini API | Food recommendations |
| AI SDK | @google/genai | Gemini API communication |
| Payment Gateway | Razorpay | Online payment processing in Test Mode |
| Input Sanitization | sanitize-html | Cleaning untrusted HTML input |
| Request Protection | express-rate-limit | Limiting repeated requests on configured routes |
| Environment Configuration | dotenv | Loading environment variables |
| Version Control | Git and GitHub | Source code management |
| CI | GitHub Actions | Automated backend checks |

## 4. System Architecture

CampusBite uses a separate frontend architecture with a shared backend.

### 4.1 Student Application

The Student Application provides:

- Student registration and login.
- Menu browsing.
- Food category selection.
- Cart management.
- Pickup slot selection.
- Order creation.
- Online payment through Razorpay.
- AI-powered food recommendations.
- Order information and confirmation.

### 4.2 Management Application

The Management Application provides:

- Order dashboard.
- Order details.
- Order preparation status management.
- Food availability management.
- Pickup schedule information.
- AI recommendation history.

### 4.3 Shared Backend

The backend is responsible for:

- Receiving frontend API requests.
- Validating incoming data.
- Authenticating users.
- Checking authorization where configured.
- Reading and writing PostgreSQL records.
- Managing MongoDB documents.
- Generating Gemini recommendations.
- Creating and verifying Razorpay payments.
- Returning API responses.

## 5. Backend API Specification

Local backend base URL:

`http://localhost:5000`

### 5.1 Authentication APIs

Base path: `/api/auth`

#### POST /api/auth/register

**Purpose:** Register a new student account.

Request body:

```json
{
  "name": "Student Name",
  "email": "student@example.com",
  "password": "StudentPassword123"
}
```

Processing:

1. Receive the registration details.
2. Validate the submitted information.
3. Normalize the email address.
4. Check whether the email is already registered.
5. Hash the password using bcryptjs.
6. Store the account in MongoDB.
7. Return the registration response.

Passwords are stored as hashes rather than plain text.

#### POST /api/auth/login

**Purpose:** Authenticate an existing student.

Request body:

```json
{
  "email": "student@example.com",
  "password": "StudentPassword123"
}
```

Processing:

1. Receive the login credentials.
2. Validate the submitted information.
3. Find the student account using the email address.
4. Compare the submitted password with the stored password hash.
5. Generate a JWT after successful authentication.
6. Return the token and student information.

The successful login response contains authentication information such as:

- JWT token.
- Student ID.
- Student name.
- Student email.
- Student role.

#### GET /api/auth/test

**Purpose:** Test an authenticated API request.

The authentication middleware verifies the JWT before allowing access.

#### GET /api/auth/staff-test

**Purpose:** Test staff-role authorization.

The endpoint uses authentication and staff-role authorization checks.

### 5.2 Authentication Middleware

The authentication middleware protects restricted endpoints.

Responsibilities:

1. Read the Authorization header.
2. Extract the Bearer token.
3. Verify the JWT using the configured secret.
4. Identify the authenticated user.
5. Attach authenticated user information to the request.
6. Continue processing if verification succeeds.
7. Return an authentication error if the token is missing or invalid.

Protected requests use:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

The frontend retrieves the token from browser local storage:

```typescript
const token = localStorage.getItem('campusbite_token');
```

The token is included in protected API requests, including student order creation.

### 5.3 Menu APIs

#### GET /

**Purpose:** Check whether the backend server is running.

#### GET /api/menu

**Purpose:** Retrieve menu items from PostgreSQL.

The response contains menu information such as item IDs, names, prices, categories and availability.

#### GET /api/menu/:id

**Purpose:** Retrieve an individual menu item using its ID.

#### PATCH /api/menu/:id/availability

**Purpose:** Update the availability of a menu item.

Example request:

```json
{
  "availability_status": "UNAVAILABLE"
}
```

Allowed availability values:

- AVAILABLE
- UNAVAILABLE

### 5.4 Order APIs

#### GET /api/orders

**Purpose:** Retrieve orders and their associated information.

#### GET /api/orders/:id

**Purpose:** Retrieve details of an individual order.

#### POST /api/orders

**Purpose:** Create a student pre-order.

**Authentication:** Requires a valid JWT.

Example request:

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

Validation includes:

- Valid authentication token.
- At least one order item.
- Valid menu item IDs.
- Positive whole-number quantities.
- Food item availability.
- Valid pickup slot.
- Available pickup slot capacity.

The backend calculates the order total using database prices instead of trusting prices submitted by the frontend.

The authenticated student's MongoDB user ID is associated with the order.

Initial order status:

`PENDING_PAYMENT`

#### GET /api/orders/:id

**Purpose:** Retrieve a specific order and its details.

#### PATCH /api/orders/:id/status

**Purpose:** Update the order preparation status.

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

### 5.5 Pickup Slot APIs

#### GET /api/pickup-slots

**Purpose:** Retrieve future pickup slots that are open and have available capacity.

The response includes:

- Slot ID.
- Start time.
- End time.
- Maximum orders.
- Booked orders.
- Remaining capacity.

Expired slots and slots without remaining capacity are excluded from available results.

#### POST /api/pickup-slots

**Purpose:** Create a pickup slot.

Example request:

```json
{
  "start_at": "2026-12-23T14:00:00+05:30",
  "end_at": "2026-12-23T14:15:00+05:30",
  "max_orders": 10
}
```

Validation includes:

- Start time must be in the future.
- End time must be after start time.
- Maximum order capacity must be valid.

Each customer order counts as one pickup slot booking, regardless of the number of food items.

### 5.6 Payment APIs

#### POST /api/payments/create-order

**Purpose:** Create a Razorpay payment order.

Example request:

```json
{
  "order_id": 1
}
```

Processing:

1. Retrieve the CampusBite order from PostgreSQL.
2. Retrieve the associated payment record.
3. Check the payment status.
4. Retrieve the amount from the database.
5. Create a Razorpay order in INR.
6. Save the Razorpay order ID in the payment record.
7. Return the payment order details to the frontend.

#### POST /api/payments/verify

**Purpose:** Verify the Razorpay payment and update the CampusBite payment record.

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
5. Verify the payment order ID, amount, currency and captured status.
6. Update the payment record after successful verification.

After successful verification:

- Payment status becomes `SUCCESS`.
- The CampusBite order can move to `PLACED`.

**Current implementation status:** Razorpay Test Mode integration has been implemented. However, a recent payment-order creation attempt returned HTTP 400 with `BAD_REQUEST_ERROR` and the description `Access Denied`. The complete payment workflow requires another successful end-to-end test.

### 5.7 MongoDB Conversation APIs

Base path: `/api/conversations`

#### POST /api/conversations

Create a conversation document.

#### GET /api/conversations

Retrieve conversation records.

#### GET /api/conversations/:id

Retrieve a particular conversation using its MongoDB document ID.

#### PATCH /api/conversations/:id

Update conversation information or messages.

#### DELETE /api/conversations/:id

Delete a conversation document.

These endpoints provide MongoDB CRUD functionality.

### 5.8 AI Recommendation APIs

Base path: `/api/ai`

#### POST /api/ai/recommend

**Purpose:** Generate food recommendations based on student preferences.

Example request:

```json
{
  "studentName": "Student",
  "preferences": "Vegetarian food with high protein"
}
```

Processing:

1. Receive the student's preferences.
2. Validate the submitted information.
3. Retrieve available menu items from PostgreSQL.
4. Send the preferences and available menu information to Gemini.
5. Generate structured JSON recommendations.
6. Parse the Gemini response.
7. Validate the recommended food items against the available menu.
8. Save recommendation history in MongoDB.
9. Return the recommendations to the frontend.

The backend checks recommendations against the available menu to prevent invented menu items from being returned.

#### GET /api/ai/recommendations

**Purpose:** Retrieve saved AI recommendation records.

The Management Application can use this endpoint to display recommendation history.

## 6. Database Design

CampusBite uses two databases because relational order information and document-based AI information have different storage requirements.

### 6.1 PostgreSQL

PostgreSQL stores structured transactional information.

| Table | Purpose |
|---|---|
| menu_items | Stores food names, categories, prices and availability |
| pickup_slots | Stores pickup schedules and capacity |
| orders | Stores customer order information |
| order_items | Stores individual food items belonging to orders |
| payments | Stores payment information |
| kitchen_load | Stores kitchen workload information |
| order_events | Stores order status history |
| users | Used only if included in the actual relational schema |

The actual SQL schema in `backend/database/schema.sql` is the source of truth for table names and columns.

### 6.2 PostgreSQL Relationships

- One order can contain multiple order items.
- One order can have an associated payment record.
- One pickup slot can be associated with multiple orders.
- One menu item can appear in multiple order items.
- One order can have multiple order status events.

Primary keys and foreign keys maintain relational integrity.

SQL JOIN operations retrieve related information from tables such as `orders`, `order_items` and `menu_items`.

### 6.3 MongoDB Collections

MongoDB Atlas stores document-based information.

#### Student User Collection

Purpose: Store student authentication information.

Typical fields:

- name
- email
- password (hashed)
- role
- createdAt
- updatedAt

Mongoose is used to define and interact with MongoDB models.

#### Conversations Collection

Model file:

`backend/models/Conversation.js`

Typical fields:

- studentName
- messages
  - role
  - content
- createdAt
- updatedAt

Message roles include:

- user
- assistant

#### FoodRecommendations Collection

Model file:

`backend/models/FoodRecommendation.js`

Typical fields:

- studentName
- preferences
- recommendedFoods
- explanation
- createdAt
- updatedAt

Mongoose schemas define document structures and validation rules.

## 7. Order and Payment Data Models

### 7.1 Order

Important fields include:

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

### 7.2 Order Item

Important fields include:

- id
- order_id
- menu_item_id
- item_name_snapshot
- quantity
- unit_price_paise
- prep_minutes_snapshot

### 7.3 Payment

Important fields include:

- id
- order_id
- provider_order_id
- provider_payment_id
- amount_paise
- status
- created_at

### 7.4 Pickup Slot

Important fields include:

- id
- start_at
- end_at
- max_orders
- is_open

Amounts are stored in paise to avoid floating-point currency calculation errors.

The exact column definitions should be checked against the SQL schema.

## 8. AI Integration and Prompt Engineering

CampusBite integrates Google's Gemini API to generate food recommendations.

Service file:

`backend/services/geminiService.js`

The service receives:

- Student food preferences.
- Available menu items retrieved from PostgreSQL.

### 8.1 Prompt Engineering Rules

The prompt instructs Gemini to:

1. Recommend only food items from the supplied menu.
2. Recommend only available food items.
3. Consider vegetarian and non-vegetarian preferences.
4. Avoid inventing food names and prices.
5. Return up to three suitable recommendations.
6. Explain why each recommendation is suitable.

### 8.2 Structured Output

The Gemini integration is designed to return structured JSON.

Example:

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

The backend parses the AI response and checks the recommended food names against the available PostgreSQL menu.

Only validated menu items should be returned to the frontend.

### 8.3 AI History

Recommendation records are saved in MongoDB using the `FoodRecommendation` model.

The saved information can be retrieved through:

`GET /api/ai/recommendations`

This allows the Management Application to display previous AI recommendation activity.

## 9. Frontend Design

### 9.1 Student Application

The Student Application is developed using React, TypeScript and Vite.

Main responsibilities:

- Student registration and login.
- Store the authentication token after successful login.
- Fetch and display menu items.
- Organize menu items by category.
- Add and remove cart items.
- Calculate cart totals.
- Fetch available pickup slots.
- Submit authenticated pre-orders.
- Create Razorpay payment orders.
- Open Razorpay Checkout.
- Submit payment verification information.
- Display order confirmation after successful payment.
- Collect student preferences for AI recommendations.
- Display AI-generated recommendations.

### 9.2 Client-Side Routing

React Router is used to navigate between student application pages.

Main routes include:

| Route | Page |
|---|---|
| `/` | Student Home Page |
| `/login` | Student Login Page |
| `/ai-recommendations` | AI Recommendations Page |

React Router components such as `Routes`, `Route` and `Link` support client-side navigation.

### 9.3 React Concepts Used

- Components and component composition.
- Props for passing information between components.
- `useState` for managing application state.
- `useEffect` for loading data and handling side effects.
- `useRef` for retaining references between renders.
- Async/await for API requests.
- Conditional rendering for loading, error and success states.
- Local storage for retaining the authentication token in the browser.

### 9.4 Management Application

The Management Application is a separate React application.

Its main responsibilities include:

- Display dashboard statistics.
- Fetch and display orders.
- View order details.
- Display pickup schedules.
- Accept orders.
- Update order preparation statuses.
- Mark orders as ready and collected.
- Manage food availability.
- Display saved AI recommendation history.

Staff authentication and complete role-based access control must be verified before treating the Management Application as production-secure.

## 10. JavaScript Concepts and Closure Implementation

CampusBite uses JavaScript and TypeScript concepts in the frontend and backend.

Important concepts include:

- Async/await.
- Promises.
- Callbacks.
- Closures.
- Event loop.
- Hoisting.
- Array methods such as `map`, `filter` and `reduce`.
- JSON parsing and serialization.
- Error handling using `try`, `catch` and `finally`.

### 10.1 Closure-Based Cart Action Counter

A closure is a function that retains access to variables from its outer lexical scope even after the outer function has finished executing.

CampusBite uses a closure to maintain a cart action counter.

Utility file:

`frontend/src/utils/cartCounter.ts`

Implementation:

```typescript
export function createCartCounter() {
  let count = 0;

  return function () {
    count++;
    return count;
  };
}
```

The returned function retains access to the `count` variable.

Each time the returned function is called, the count increases by one.

### 10.2 Integration with React

The counter is initialized using `useRef` in the Student Application.

```typescript
const cartActionCounter = useRef(createCartCounter());
const [totalAddActions, setTotalAddActions] = useState(0);
```

When a student adds an item to the cart:

```typescript
setTotalAddActions(cartActionCounter.current());
```

The interface displays the total number of add-to-cart actions.

Example:

```tsx
<p>Total Add-to-Cart Actions: {totalAddActions}</p>
```

**Why this demonstrates a closure:**

- The `createCartCounter` function creates a local variable named `count`.
- The returned function remembers that variable.
- The count is not reset every time the returned function is called.
- `useRef` retains the returned function between React renders.
- `useState` updates the interface when the count changes.

This implementation demonstrates closures, lexical scope, `useRef` and React state management.

## 11. Middleware and Error Handling

The Express backend uses middleware to process incoming requests and handle errors.

### 11.1 Middleware

| Middleware | Purpose |
|---|---|
| `cors()` | Allows communication between frontend applications and the backend |
| `express.json()` | Parses incoming JSON request bodies |
| `dotenv` | Loads environment variables |
| Authentication middleware | Verifies JWT tokens |
| Authorization middleware | Checks user roles where configured |
| Sanitization middleware | Cleans untrusted user input |
| Rate limiter | Limits repeated requests on configured routes |
| Error-handling middleware | Handles application errors |

### 11.2 Input Sanitization

The project includes a sanitization middleware:

`backend/middleware/sanitizeInput.js`

Its purpose is to clean untrusted user input before it reaches application logic.

The middleware processes incoming request data and sanitizes HTML content.

Example:

Input:

```html
<script>alert(1)</script>CampusBite
```

Expected sanitized value:

```text
CampusBite
```

Password values are intentionally left unchanged by this sanitization step because password processing is handled separately through validation and bcryptjs hashing.

### 11.3 Rate Limiting

The backend uses `express-rate-limit` for configured request limits.

The authentication rate limiter is configured to restrict repeated authentication requests.

This helps reduce repeated login or registration attempts.

### 11.4 Error Handling

The backend handles errors and returns appropriate HTTP responses.

| Status Code | Meaning | Example |
|---|---|---|
| 200 | OK | Successful GET or update |
| 201 | Created | Resource created |
| 400 | Bad Request | Invalid input |
| 401 | Unauthorized | Missing or invalid JWT |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Order or menu item not found |
| 500 | Internal Server Error | Unexpected server error |

The frontend displays suitable messages when API requests fail.

## 12. Security Considerations

CampusBite uses several security measures:

1. Database credentials are stored in environment variables.
2. MongoDB connection URI is stored in backend environment variables.
3. JWT secret is stored in backend environment variables.
4. Razorpay credentials are stored in backend environment variables.
5. Gemini API keys are stored in backend environment variables.
6. `.env` files are excluded from Git.
7. Passwords are hashed using bcryptjs.
8. JWT tokens authenticate protected requests.
9. Backend authorization checks are used where configured.
10. Input sanitization reduces the risk of malicious HTML input.
11. Rate limiting restricts repeated requests on configured endpoints.
12. Secret keys are not included in frontend code.
13. Order amounts are calculated using database prices.
14. Payment verification is performed on the backend.
15. PostgreSQL transactions are used for transactional operations where implemented.

### Additional Production Security

The following areas require further review before production deployment:

- HTTPS configuration.
- Secure token storage and token expiration.
- Complete staff authentication and authorization.
- Role-based access control for every management endpoint.
- Request validation across all endpoints.
- Payment webhook and reconciliation handling.
- Production logging and monitoring.
- Protection against unauthorized order status updates.

## 13. Testing and Verification

CampusBite includes manual testing and automated testing work.

### 13.1 Features Implemented and Tested to Varying Degrees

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
17. Input sanitization middleware.
18. Closure-based cart action counter.

### 13.2 Frontend Build Verification

The Student Application production build has completed successfully using:

```powershell
npm run build
```

The build runs TypeScript checks and Vite production compilation.

### 13.3 Automated Backend Testing

The project uses the built-in Node.js test runner with `node:test` and assertions from `node:assert/strict`.

Test file:

`tests/sanitizeInput.test.js`

The planned sanitizer tests cover:

- Removing HTML and script tags from user input.
- Preserving normal text and email values.
- Leaving password values unchanged.
- Sanitizing nested objects and arrays.
- Calling the Express `next()` callback.

The test file has been created, but its import path needs to match the actual location of the sanitization middleware before the tests can be considered successful.

The backend test command is configured to run the root-level test file:

```powershell
npm test
```

**Important:** The sanitizer test must successfully execute before it is reported as passing.

### 13.4 GitHub Actions CI

Workflow file:

`.github/workflows/backend-ci.yml`

The workflow is configured to run on pushes and pull requests targeting the `main` branch.

Current workflow checks include:

1. Checking out the repository.
2. Setting up Node.js 22.
3. Installing backend dependencies using `npm ci`.
4. Checking JavaScript syntax using `node --check`.

Automated test execution should be included in the workflow after the sanitizer test path is corrected and the test suite passes.

### 13.5 Areas Requiring Further End-to-End Testing

1. Razorpay Test Mode payment-order creation.
2. Razorpay Checkout payment completion.
3. Payment signature and payment status verification.
4. Complete order confirmation after successful payment.
5. Complete staff order workflow.
6. Management Application authorization.
7. Full end-to-end testing across both applications.
8. Automated backend test execution.
9. Automated frontend testing.
10. Browser verification of the closure-based cart counter.

**Current payment issue:** A recent Razorpay payment-order creation attempt returned HTTP 400 with `BAD_REQUEST_ERROR: Access Denied`. Therefore, the complete payment workflow must not be considered fully verified.

## 14. Deployment and Configuration

### 14.1 Environment Variables

The backend uses environment variables for sensitive configuration.

Examples of configuration categories include:

- PostgreSQL connection settings.
- MongoDB connection URI.
- JWT secret.
- Razorpay key ID.
- Razorpay key secret.
- Gemini API key.
- Server port.

Frontend environment variables include the backend API URL and other non-secret frontend configuration.

Secret credentials must remain on the backend and must never be exposed through frontend environment variables.

### 14.2 Local Development

The backend runs on:

`http://localhost:5000`

The Student Application and Management Application run as separate Vite development servers.

Each application has its own package configuration and dependencies.

## 15. Future Improvements

The following improvements are planned for future development:

1. Complete staff login and role-based authorization.
2. Walk-in order management.
3. Integration with the cafe's existing POS software.
4. Production Razorpay payment processing.
5. Refund and cancellation management.
6. Email and SMS notifications.
7. Improved AI recommendations using student order history.
8. AI recommendation buttons connected directly to the cart.
9. Estimated preparation time for each order.
10. Cloud deployment and production monitoring.
11. Automated backend and frontend testing.
12. Improved application security and monitoring.
13. Better reporting and analytics for cafe management.

## 16. Conclusion

CampusBite is designed as a full-stack university cafe pre-ordering system with separate Student and Management applications and a shared backend.

The project combines React, TypeScript, Node.js, Express, PostgreSQL, MongoDB, JWT authentication, bcryptjs password hashing, Gemini AI integration and Razorpay payment processing.

It demonstrates important software development concepts such as REST API design, relational and NoSQL databases, authentication, input sanitization, closures, asynchronous programming, AI integration, payment verification, Git version control and continuous integration.

The implementation is being developed and tested incrementally. Features that still require successful end-to-end verification, especially payment processing, staff authorization and automated testing, are identified separately to maintain accurate technical documentation.