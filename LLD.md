# Low-Level Design (LLD) — CampusBite

## 1. Project Overview

CampusBite is a university cafe pre-ordering system designed to reduce waiting time during busy lunch hours.

The application allows students to browse the cafe menu, add food items to their cart, select pickup slots, place orders, make online payments and receive AI-powered food recommendations based on their preferences.

The project contains two separate frontend applications connected to a shared backend:

1. **Student Application** – Allows students to register, log in, browse food items, manage their cart, select pickup slots, make payments and receive AI recommendations.
2. **Management Application** – Allows cafe staff to log in, view incoming orders, manage food availability and update order statuses.

Both applications communicate with a common backend API.

The main objective is to reduce waiting time, improve order management and provide a convenient food pre-ordering experience.

---

## 2. Project Repository Structure

The project is organized into separate frontend applications, a backend application, tests and documentation.

```text
CampusBite/
│
├── .github/
│   └── workflows/
│       └── backend-ci.yml
│
├── backend/
│   ├── config/
│   │   ├── db.js
│   │   └── mongodb.js
│   │
│   ├── middleware/
│   │   └── sanitizeInput.js
│   │
│   ├── models/
│   │   └── MongoDB models
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── aiRoutes.js
│   │   ├── conversationRoutes.js
│   │   ├── orderRoutes.js
│   │   ├── menuRoutes.js
│   │   ├── paymentRoutes.js
│   │   └── pickupSlotRoutes.js
│   │
│   ├── services/
│   │   └── Gemini AI service
│   │
│   ├── tests/
│   │
│   ├── index.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── FoodCard.tsx
│   │   │
│   │   ├── pages/
│   │   │   ├── StudentLogin.tsx
│   │   │   ├── AIRecommendations.tsx
│   │   │   └── JavaScriptConcepts.tsx
│   │   │
│   │   ├── utils/
│   │   │   └── cartCounter.ts
│   │   │
│   │   └── App.tsx
│   │
│   └── package.json
│
├── management/
│   └── src/
│       ├── components/
│       ├── pages/
│       └── App.tsx
│
├── tests/
│   ├── aiEvaluation.test.js
│   └── sanitizeInput.test.js
│
├── PRD.md
├── HLD.md
└── LLD.md
```

The structure above shows the main project components. Some additional files and folders may exist in the actual repository.

Environment variables are stored in `.env` files and are not committed to GitHub.

---

## 3. Technology Stack

| Component | Technology | Purpose |
|---|---|---|
| Student Frontend | React, TypeScript | Student interface |
| Management Frontend | React, TypeScript | Staff interface |
| Frontend Build Tool | Vite | Development and production builds |
| Routing | React Router | Navigation between pages |
| Backend | Node.js, Express.js | API development |
| Relational Database | PostgreSQL | Menu, orders and pickup slots |
| Document Database | MongoDB Atlas | Student accounts and AI conversation data |
| Database Integration | pg, Mongoose | Database communication |
| Authentication | JWT | Secure user authentication |
| Password Security | bcryptjs | Password hashing |
| AI Integration | Gemini API | Food recommendations |
| AI SDK | @google/genai | Communication with Gemini |
| Payment Gateway | Razorpay | Online payment processing |
| Input Sanitization | sanitize-html | Removing unsafe HTML |
| Rate Limiting | express-rate-limit | Limiting repeated API requests |
| Environment Management | dotenv | Managing environment variables |
| Version Control | Git and GitHub | Source code management |
| CI | GitHub Actions | Automated backend checks |
| Testing | Node.js Test Runner | Backend unit tests |

---

## 4. System Architecture

CampusBite follows a three-layer architecture.

### 4.1 Presentation Layer

The presentation layer contains two independent React applications.

**Student Application**

Main responsibilities:

- Student registration and login.
- Displaying the food menu.
- Adding and removing items from the cart.
- Selecting pickup slots.
- Placing orders.
- Making online payments.
- Displaying AI food recommendations.
- Viewing order information.

**Management Application**

Main responsibilities:

- Staff login.
- Viewing incoming orders.
- Managing food availability.
- Updating order statuses.
- Monitoring order information.

### 4.2 Application Layer

The backend is developed using Node.js and Express.js.

It handles:

- API requests from both frontend applications.
- Authentication and authorization.
- Menu management.
- Order processing.
- Pickup-slot management.
- Payment verification.
- AI recommendation requests.
- Conversation management.
- Input sanitization and error handling.

### 4.3 Data Layer

CampusBite uses two databases.

**PostgreSQL**

Stores structured transactional information such as:

- Menu items.
- Orders.
- Order items.
- Pickup slots.
- Payment information.

**MongoDB Atlas**

Stores document-based information such as:

- Student account information.
- AI conversations.
- Food recommendation history.

---

## 5. Backend API Design

The backend runs locally on port `5000`.

Base URL:

```text
http://localhost:5000
```

### 5.1 Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register a student |
| POST | /api/auth/login | Authenticate a user |
| GET | /api/auth/test | Test authentication |
| GET | /api/auth/staff-test | Test staff authentication |

**Student Registration**

Request:

```json
{
  "name": "Student Name",
  "email": "student@example.com",
  "password": "StudentPassword123"
}
```

**Student Login**

Request:

```json
{
  "email": "student@example.com",
  "password": "StudentPassword123"
}
```

After successful login, the backend generates a JWT token.

The frontend stores the authentication token and sends it with protected API requests.

Example authorization header:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

The frontend uses the following local storage key for the token:

```javascript
localStorage.getItem('campusbite_token')
```

Passwords are hashed using bcryptjs before storage.

### 5.2 Menu APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/menu | Retrieve all menu items |
| GET | /api/menu/:id | Retrieve a specific menu item |
| PATCH | /api/menu/:id/availability | Update food availability |

Menu items contain information such as:

- Item ID.
- Food name.
- Description.
- Price.
- Category.
- Vegetarian or non-vegetarian classification.
- Availability status.

The backend returns available menu items to the frontend.

### 5.3 Order APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/orders | Retrieve orders |
| GET | /api/orders/:id | Retrieve a specific order |
| POST | /api/orders | Create a new order |
| PATCH | /api/orders/:id/status | Update order status |

**Create Order Request**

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

The backend validates the selected menu items, calculates the order total using database prices and checks the selected pickup slot.

The order is initially created with a pending payment status.

After successful payment verification, the order can move to the placed status.

### 5.4 Pickup Slot APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/pickup-slots | Retrieve available pickup slots |
| POST | /api/pickup-slots | Create a pickup slot |

Example request:

```json
{
  "start_at": "2026-12-23T14:00:00+05:30",
  "end_at": "2026-12-23T14:15:00+05:30",
  "max_orders": 10
}
```

The backend checks the number of existing non-cancelled orders for a pickup slot.

A slot is unavailable when its maximum order capacity is reached or its time has passed.

### 5.5 Payment APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/payments/create-order | Create a Razorpay payment order |
| POST | /api/payments/verify | Verify payment details |

The payment process works as follows:

1. Student confirms the cart and pickup slot.
2. Backend creates a pending order.
3. Backend creates a Razorpay payment order.
4. Student completes payment through the Razorpay checkout interface.
5. Frontend sends payment details to the backend.
6. Backend verifies the payment signature.
7. After successful verification, the order status changes to `PLACED`.

Payment amounts are handled in paise when communicating with Razorpay.

For example:

```text
₹179 = 17900 paise
```

The project currently uses Razorpay Test Mode for payment testing.

### 5.6 AI Recommendation APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/ai/recommend | Generate food recommendations |
| GET | /api/ai/recommendations | Retrieve recommendation history |

Example request:

```json
{
  "studentName": "Student",
  "preferences": "Vegetarian food with high protein"
}
```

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

The AI recommendation service uses the Gemini API.

The backend provides menu information and student preferences to the AI service.

The recommendation output is checked against the available menu before being returned to the frontend.

### 5.7 Conversation APIs

The conversation APIs manage AI conversation information.

The main operations include:

- Creating conversations.
- Retrieving conversations.
- Updating conversation information.
- Maintaining AI recommendation history.

Conversation information is stored in MongoDB.

---

## 6. Database Design

CampusBite uses PostgreSQL and MongoDB Atlas.

### 6.1 PostgreSQL Database

Database name:

```text
campusbite
```

PostgreSQL is used for structured and transactional data.

**Menu Table**

| Column | Description |
|---|---|
| id | Unique menu item ID |
| name | Food item name |
| description | Food description |
| price_paise | Food price in paise |
| category | Food category |
| is_vegetarian | Vegetarian classification |
| availability | Availability status |

**Orders Table**

| Column | Description |
|---|---|
| id | Unique order ID |
| student_id | Student reference |
| slot_id | Selected pickup slot |
| total_amount | Total order amount |
| status | Current order status |
| payment_status | Payment status |
| created_at | Order creation time |

**Order Items Table**

| Column | Description |
|---|---|
| id | Unique order item ID |
| order_id | Related order ID |
| menu_item_id | Related menu item |
| quantity | Number of items |
| item_price | Price snapshot |

**Pickup Slots Table**

| Column | Description |
|---|---|
| id | Unique slot ID |
| start_at | Slot starting time |
| end_at | Slot ending time |
| max_orders | Maximum allowed orders |

The actual database schema is the source of truth for column names and relationships.

### 6.2 Database Relationships

The main relationships are:

- One student can place multiple orders.
- One pickup slot can be associated with multiple orders.
- One order can contain multiple order items.
- Each order item refers to a menu item.

These relationships help maintain structured order information.

### 6.3 MongoDB Atlas

MongoDB is used for document-based information.

Main collections include:

**Student User Collection**

Stores student account information, including:

- Student name.
- Email address.
- Hashed password.
- User role.

**Conversations Collection**

Stores AI conversation information, including:

- Conversation details.
- Student reference.
- Messages.
- Timestamps.

**FoodRecommendation Collection**

Stores AI recommendation history and related information.

MongoDB is accessed through Mongoose.

---

## 7. Order Processing Logic

The order process follows a defined status lifecycle.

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

### Order Processing Steps

1. Student selects food items.
2. Student adds items to the cart.
3. Student selects a pickup slot.
4. Backend validates the order.
5. Backend calculates the total amount.
6. A pending payment order is created.
7. Student completes payment.
8. Backend verifies the payment.
9. Order status changes to `PLACED`.
10. Staff accepts the order.
11. Staff updates the order to `PREPARING`.
12. Staff marks the order as `READY`.
13. Student collects the order.
14. Staff or the order workflow updates the status to `COLLECTED`.

This workflow separates payment processing from food preparation and collection.

---

## 8. AI Integration and Prompt Engineering

CampusBite integrates Google's Gemini API to provide personalized food recommendations.

The AI service receives student preferences and relevant menu information.

### 8.1 AI Recommendation Process

1. Student opens the AI recommendation page.
2. Student enters food preferences.
3. Frontend sends preferences to the backend.
4. Backend retrieves relevant menu information.
5. Backend sends a structured prompt to Gemini.
6. Gemini generates recommendations.
7. Backend validates the AI response.
8. Valid recommendations are returned to the frontend.
9. Recommendation history can be stored in MongoDB.

### 8.2 Prompt Engineering

The AI prompt is designed to provide relevant and accurate recommendations.

The prompt includes rules such as:

- Recommend only items available in the supplied menu.
- Respect vegetarian and non-vegetarian preferences.
- Do not invent food item names.
- Do not invent food prices.
- Return a limited number of recommendations.
- Provide a short reason for each recommendation.
- Follow the expected JSON response structure.

### 8.3 Structured AI Output

The expected response contains:

```json
{
  "recommendations": [
    {
      "item_name": "Food Item Name",
      "reason": "Reason for recommendation"
    }
  ],
  "message": "Recommendation message"
}
```

Structured output makes it easier for the backend to validate and process the AI response.

### 8.4 AI Evaluation

The project includes automated AI recommendation evaluation tests.

These tests check whether:

- Vegetarian recommendations are accepted.
- Non-vegetarian food is rejected for vegetarian preferences.
- Unavailable food items are rejected.
- Invented food names are rejected.
- Valid non-vegetarian recommendations are accepted.
- More than three recommendations are rejected.
- Invalid AI response formats are rejected.

These tests validate recommendation rules locally without depending on a live Gemini API response.

### 8.5 AI Safety

The backend validates AI output before returning recommendations.

It checks recommendation names against the available menu and verifies that the response follows the expected format.

Student input is also sanitized before being processed.

AI-generated content is treated as untrusted data and is not allowed to directly perform database operations.

---

## 9. Frontend Design

The frontend is developed using React and TypeScript.

The project has two independent frontend applications.

### 9.1 Student Application

Main pages and features include:

**Student Login**

Allows students to authenticate using their email and password.

**Menu Page**

Displays available food items with their names, prices, categories and availability.

**Food Card Component**

A reusable component used to display food information.

The component receives information through props.

Example:

```tsx
interface FoodCardProps {
  itemName: string;
  price: number;
}

function FoodCard({ itemName, price }: FoodCardProps) {
  return (
    <div>
      <h3>{itemName}</h3>
      <p>Price: ₹{price}</p>
    </div>
  );
}

export default FoodCard;
```

This improves component reusability and reduces repeated UI code.

**Cart**

Allows students to add and remove food items and view the total order amount.

**AI Recommendations**

Allows students to enter their food preferences and receive AI-powered recommendations.

**Pickup Slot Selection**

Allows students to choose an available pickup time.

### 9.2 Management Application

The management application provides staff with tools to manage cafe operations.

Main features include:

- Staff login.
- Order dashboard.
- Incoming order information.
- Menu availability management.
- Order status management.

### 9.3 React Concepts Used

The frontend uses several React concepts:

- Functional components.
- Props.
- State management using `useState`.
- References using `useRef`.
- Component composition.
- Reusable components.
- Event handling.
- Conditional rendering.
- React Router for navigation.

---

## 10. JavaScript Concepts Demonstrated

The project includes a JavaScript concepts demonstration page.

The page demonstrates important JavaScript concepts relevant to application development.

### 10.1 Closures

A closure allows an inner function to access variables from its outer function even after the outer function has finished executing.

CampusBite uses a closure-based cart action counter.

File:

```text
frontend/src/utils/cartCounter.ts
```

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

The returned function maintains access to the `count` variable.

The count is preserved between function calls because of the closure.

### 10.2 Integration with React

The closure-based counter is integrated using `useRef`.

```typescript
const cartActionCounter = useRef(createCartCounter());

const [totalAddActions, setTotalAddActions] = useState(0);
```

When an item is added to the cart:

```typescript
setTotalAddActions(cartActionCounter.current());
```

The counter can be displayed in the interface:

```tsx
<p>Total Add-to-Cart Actions: {totalAddActions}</p>
```

The closure maintains the counter value, while React state updates the displayed value.

### 10.3 Event Loop

The event loop manages the execution of synchronous JavaScript code and asynchronous callbacks.

The demonstration explains:

- Call stack.
- Web APIs and asynchronous operations.
- Callback queue.
- Microtask queue.
- Event loop execution.

### 10.4 Hoisting

Hoisting is JavaScript behavior where declarations are processed before code execution.

The demonstration explains the differences between:

- `var`
- `let`
- `const`
- Function declarations.

### 10.5 Promises and Callbacks

The project demonstrates asynchronous programming concepts.

Callbacks are functions passed to other functions for later execution.

Promises represent the eventual completion or failure of an asynchronous operation.

The demonstration includes:

- Callback functions.
- Promise creation.
- `.then()`.
- `.catch()`.
- Async and await.

---

## 11. Reusable Components and Code Organization

CampusBite uses reusable components to improve maintainability.

For example, the `FoodCard` component is separated from the menu page.

This provides the following benefits:

- Reduces duplicate code.
- Improves readability.
- Makes components easier to maintain.
- Allows the same component to be reused.
- Separates UI responsibilities.

The frontend also separates utility functions from page components.

The closure-based cart counter is maintained in a separate utility file.

---

## 12. Middleware and Error Handling

The backend uses middleware to process incoming requests before they reach route handlers.

### 12.1 Input Sanitization

CampusBite uses `sanitize-html` to remove unsafe HTML content from user input.

The sanitization middleware is located at:

```text
backend/middleware/sanitizeInput.js
```

Example:

Input:

```text
<script>alert(1)</script>CampusBite
```

Sanitized output:

```text
CampusBite
```

The middleware also handles nested objects and arrays.

Password fields are not modified by the HTML sanitizer because password processing is handled separately through password hashing.

### 12.2 Rate Limiting

The project uses `express-rate-limit` to reduce repeated requests to authentication endpoints.

The authentication limiter is configured with:

- Time window: 15 minutes.
- Maximum requests: 10.

This helps reduce brute-force login attempts.

### 12.3 Error Handling

The backend uses appropriate HTTP status codes to communicate the result of API requests.

| Status Code | Meaning |
|---|---|
| 200 | Request successful |
| 201 | Resource created |
| 400 | Invalid request |
| 401 | Authentication required or invalid |
| 403 | Access forbidden |
| 404 | Resource not found |
| 500 | Internal server error |

Errors should return meaningful messages without exposing sensitive server information.

---

## 13. Security Design

CampusBite implements several security measures.

### 13.1 Password Hashing

Passwords are hashed using bcryptjs before being stored.

Plain-text passwords are not stored in the database.

### 13.2 JWT Authentication

JWT tokens are generated after successful authentication.

Protected API requests use the token in the authorization header.

### 13.3 Role-Based Access Control

The application distinguishes between student and staff roles.

Student and staff permissions should be checked by the backend before allowing protected operations.

### 13.4 Input Sanitization

The sanitization middleware removes unsafe HTML from incoming user input.

### 13.5 Rate Limiting

Authentication requests are limited to reduce repeated login attempts.

### 13.6 Payment Verification

Payment details are verified on the backend using the Razorpay payment signature.

The frontend is not treated as the trusted source of payment success.

### 13.7 Environment Variables

Sensitive configuration values are stored in environment variables.

Examples include:

- Database connection strings.
- JWT secret.
- Gemini API key.
- Razorpay credentials.

These values must not be committed to the public GitHub repository.

### 13.8 AI Input and Output Validation

Student preferences and AI-generated responses are validated.

Recommendations are checked against available menu items before being returned to the frontend.

---

## 14. Testing and Quality Assurance

CampusBite uses automated tests to verify important backend functionality.

The project uses the built-in Node.js test runner.

The backend test command is:

```powershell
npm test
```

### 14.1 AI Evaluation Tests

File:

```text
tests/aiEvaluation.test.js
```

This file tests the AI recommendation evaluation logic.

It includes tests for:

1. Accepting vegetarian recommendations.
2. Rejecting non-vegetarian food for vegetarian preferences.
3. Rejecting unavailable food items.
4. Rejecting invented food names.
5. Accepting valid non-vegetarian recommendations.
6. Rejecting more than three recommendations.
7. Rejecting invalid AI response formats.

### 14.2 Sanitization Tests

File:

```text
tests/sanitizeInput.test.js
```

This file tests the input sanitization middleware.

It includes tests for:

1. Removing HTML and script tags from user input.
2. Sanitizing nested objects and arrays.

### 14.3 Test Results

The latest confirmed local backend test run produced the following results:

```text
Tests: 9
Passed: 9
Failed: 0
```

This confirms that the current AI evaluation and input sanitization test cases passed locally.

### 14.4 Frontend Build Verification

The frontend production build has also been tested using:

```powershell
npm run build
```

The Vite production build completed successfully in the confirmed test run.

### 14.5 Continuous Integration

The project includes a GitHub Actions workflow:

```text
.github/workflows/backend-ci.yml
```

The workflow is used for automated backend checks, including dependency installation and JavaScript syntax checking.

The automated local test suite is available through `npm test`. Test execution in the GitHub Actions workflow should be verified separately.

---

## 15. Git and Version Control

Git and GitHub are used for source code management.

The project follows a feature-branch workflow.

Main activities include:

1. Creating feature branches.
2. Developing and testing changes.
3. Committing completed changes.
4. Pushing branches to GitHub.
5. Reviewing changes before merging.

The current development branch for rubric improvements is:

```text
feature/rubric-improvements
```

Git helps maintain the project history and allows developers to work on separate features without directly changing the main branch.

---

## 16. Environment Configuration

The backend uses environment variables through the `dotenv` package.

The `.env` file contains configuration values required by the application.

Example configuration variable names:

```env
PORT=5000
DATABASE_URL=your_postgresql_connection_string
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

These are example variable names only. Actual values must be configured locally.

The frontend uses an API base URL environment variable:

```env
VITE_API_URL=http://localhost:5000
```

Environment files containing secrets are excluded from Git tracking.

---

## 17. Deployment Considerations

The project can be deployed using separate hosting environments for the frontend applications and backend.

Possible deployment responsibilities include:

**Student Frontend**

Hosts the student-facing React application.

**Management Frontend**

Hosts the staff-facing React application.

**Backend**

Hosts the Express API server.

**PostgreSQL**

Stores transactional application data.

**MongoDB Atlas**

Stores document-based application data.

**External Services**

- Gemini API for AI recommendations.
- Razorpay for payment processing.

Before production deployment, the following should be verified:

- Production environment variables.
- Database connection security.
- HTTPS configuration.
- JWT and role-based authorization.
- Payment verification.
- API error handling.
- Frontend and backend URL configuration.
- Automated test execution in CI.
- Protection of staff-only operations.

The current Razorpay integration uses Test Mode and must be tested with production credentials and settings before accepting real payments.

---

## 18. Future Improvements

The following improvements can be added in future versions:

1. Real-time order updates using WebSockets.
2. More accurate food preparation time estimation.
3. Student order history and cancellation options.
4. Advanced AI recommendations based on previous orders.
5. Better management analytics and sales reports.
6. Automated notifications when orders are ready.
7. Improved payment failure and refund handling.
8. More comprehensive API integration tests.
9. Automated end-to-end testing for both frontend applications.
10. Improved monitoring and logging.

---

## 19. Conclusion

CampusBite is designed as a university cafe pre-ordering system that connects students and cafe staff through two separate frontend applications and a shared backend.

The system uses React and TypeScript for the frontend, Node.js and Express.js for backend development, PostgreSQL for transactional data and MongoDB Atlas for document-based information.

The integration of Gemini AI provides food recommendations based on student preferences, while Razorpay supports online payment processing.

The project also demonstrates important software engineering concepts such as reusable React components, closures, asynchronous JavaScript, JWT authentication, password hashing, input sanitization, rate limiting, automated testing and Git-based development.

The overall design focuses on maintainability, security, modularity and improving the student cafe ordering experience.