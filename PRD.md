# Product Requirements Document (PRD) — CampusBite

**Document Status:** Updated 29 December 2026

## 1. Project Overview

CampusBite is a university cafe pre-ordering system designed to reduce waiting time during busy lunch hours.

Students use a dedicated web application to browse the menu, add food items to a cart, select a pickup slot and create an order for online payment.

Cafe staff use a separate Management Application to view incoming orders, update preparation status and manage food availability.

The system also provides AI-powered food recommendations using Google's Gemini API.

PostgreSQL stores structured menu, order, order-item, pickup-slot and payment data. MongoDB Atlas stores student account information, conversations and recommendation history.

CampusBite consists of two separate React applications connected to a shared Node.js and Express backend.

## 2. Problem Statement

Students may spend a large part of their lunch break waiting in cafe queues. This reduces the time available for eating and other activities.

CampusBite aims to reduce this waiting time by allowing students to order in advance and choose a pickup slot.

It also helps cafe staff organize incoming pre-orders, manage food availability and update order preparation status more efficiently.

## 3. Project Objectives

The main objectives of CampusBite are:

- Reduce student waiting time through advance ordering.
- Provide student registration and login.
- Display menu items, prices and availability.
- Support cart management and pickup-slot selection.
- Allow authenticated students to create pre-orders.
- Support online payment through Razorpay.
- Allow staff to manage orders and food availability through a separate application.
- Provide AI food recommendations based on student preferences.
- Store conversation and recommendation history.
- Apply input validation, password hashing and JWT authentication.
- Maintain a modular and maintainable application architecture.
- Include automated tests for important backend functionality.

## 4. Target Users

### 4.1 Students

Students are the primary users of the Student Application.

Students can:

- Register an account.
- Log in securely.
- Browse menu items, categories and prices.
- Check food availability.
- Add items to their cart.
- Remove items and change cart quantities.
- View the cart total.
- Select an available pickup slot.
- Place a pre-order.
- Proceed to online payment.
- View order information and status.
- Request AI food recommendations based on their preferences.

### 4.2 Cafe Staff

Cafe staff use the Management Application.

Staff can:

- Log in to the management system.
- View dashboard information.
- View incoming orders.
- View order details and pickup information.
- Accept orders.
- Update order preparation status.
- Mark orders as ready or collected.
- Change menu-item availability.
- View saved AI recommendation history.

Staff-only operations must be protected through backend authentication and authorization.

---

## 5. Functional Requirements

### 5.1 Student Application

| ID | Requirement |
|---|---|
| FR-01 | Students can register an account. |
| FR-02 | Registered students can log in. |
| FR-03 | The backend issues and verifies JWTs for protected operations. |
| FR-04 | Students can browse menu items and categories. |
| FR-05 | Menu prices and availability are displayed. |
| FR-06 | Students can add, remove and change cart quantities. |
| FR-07 | The cart displays item count and calculated total. |
| FR-08 | The application displays available pickup slots. |
| FR-09 | Authenticated students can create pre-orders. |
| FR-10 | The application integrates Razorpay Test Mode. |
| FR-11 | The backend verifies payment information before marking an order placed. |
| FR-12 | Students can request AI recommendations based on preferences. |
| FR-13 | AI recommendations are checked against the available menu. |
| FR-14 | Students can navigate between home, login and AI recommendation pages. |

### 5.2 Management Application

| ID | Requirement |
|---|---|
| FR-15 | Staff can view dashboard information and incoming orders. |
| FR-16 | Staff can view order and pickup details. |
| FR-17 | Staff can update order preparation status. |
| FR-18 | Staff can mark orders ready and collected. |
| FR-19 | Staff can update food availability. |
| FR-20 | Staff can view saved AI recommendation history. |

### 5.3 Backend and Database

| ID | Requirement |
|---|---|
| FR-21 | Menu, orders, order items, payments and pickup slots are stored in PostgreSQL. |
| FR-22 | Student accounts, conversations and AI recommendation history are stored in MongoDB. |
| FR-23 | The backend validates order items, quantities, availability and pickup-slot capacity. |
| FR-24 | Order totals are calculated using database prices. |
| FR-25 | Protected order creation requires a valid JWT. |
| FR-26 | An order cannot become PLACED before successful payment verification. |
| FR-27 | Conversation APIs support create, read, update and delete operations where implemented. |
| FR-28 | Invalid requests and server errors return suitable HTTP responses. |
| FR-29 | Incoming request data is processed by input-sanitization middleware where configured. |

---

## 6. Non-Functional Requirements

### 6.1 Security

- Passwords must be hashed before storage.
- JWT authentication must protect restricted operations.
- Role-based authorization must restrict staff-only operations.
- API rate limiting must help prevent abuse.
- Environment variables must be used for sensitive credentials.
- User input must be validated and sanitized where appropriate.
- Payment signatures must be verified on the backend.
- AI-generated responses must be validated before being used.

### 6.2 Usability

- The interface should be simple and easy to understand.
- Students should be able to place orders with minimal steps.
- Menu items and prices should be easy to identify.
- Pickup slots should be clearly displayed.
- Staff should be able to update order statuses easily.

### 6.3 Reliability

- Order and payment information should be stored reliably.
- The backend should validate order information before processing.
- Payment verification should happen before an order is marked placed.
- Errors should be handled appropriately.
- Invalid AI recommendations should not be returned as valid menu items.

### 6.4 Maintainability

- Student and Management applications must remain separate.
- Backend routes and middleware should be organized into separate modules.
- Reusable React components should be used where appropriate.
- The project should use Git and GitHub for version control.
- Automated tests should be maintained for important application logic.

### 6.5 Scalability

- The backend should support additional users and orders as the project grows.
- Database queries should be designed efficiently.
- Frontend applications and backend services should be independently maintainable.
- Future improvements should allow real-time updates and better order monitoring.

---

## 7. Technology Stack

| Component | Technology |
|---|---|
| Student Frontend | React, TypeScript, Vite |
| Management Frontend | React, TypeScript, Vite |
| Frontend Routing | React Router |
| Backend | Node.js, Express.js |
| Relational Database | PostgreSQL |
| Document Database | MongoDB Atlas |
| Database Integration | pg, Mongoose |
| Authentication | JSON Web Tokens (JWT) |
| Password Hashing | bcryptjs |
| AI Integration | Google Gemini API |
| AI SDK | @google/genai |
| Payment Gateway | Razorpay Test Mode |
| Input Sanitization | sanitize-html |
| Rate Limiting | express-rate-limit |
| Environment Management | dotenv |
| Automated Testing | Node.js Test Runner |
| Version Control | Git and GitHub |
| Continuous Integration | GitHub Actions |

---

## 8. System Architecture

CampusBite uses a client-server architecture with two separate frontend applications and one shared backend.

### 8.1 Student Application

The Student Application provides:

- Registration and login.
- Menu browsing.
- Cart management.
- Pickup-slot selection.
- Order creation.
- Online payment.
- AI food recommendations.
- Order information.

### 8.2 Management Application

The Management Application provides:

- Staff login.
- Dashboard.
- Incoming order management.
- Order status updates.
- Food availability management.
- AI recommendation history.

### 8.3 Backend

The shared backend handles:

- Authentication.
- Menu APIs.
- Order APIs.
- Pickup-slot APIs.
- Payment APIs.
- AI recommendation APIs.
- Conversation APIs.
- Security middleware.
- Database communication.

### 8.4 Database Architecture

**PostgreSQL** stores structured transactional information.

**MongoDB Atlas** stores student account information and document-based AI data.

### 8.5 External Services

- Razorpay provides payment processing.
- Gemini API provides AI-powered recommendations.

---

## 9. Order Workflow

The order workflow is:

1. Student logs in.
2. Student browses the menu.
3. Student adds food items to the cart.
4. Student selects a pickup slot.
5. Student creates an authenticated order.
6. The order starts with `PENDING_PAYMENT` status.
7. Student attempts payment through Razorpay.
8. Backend verifies payment information.
9. After successful verification, the order becomes `PLACED`.
10. Staff accepts the order.
11. Staff updates the order to `PREPARING`.
12. Staff marks the order `READY`.
13. Student collects the order.
14. Staff marks the order `COLLECTED`.

### Order Status Flow

```text id="j0ks9c"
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

The backend must verify successful payment before an order is moved to `PLACED`.

---

## 10. AI Recommendation Workflow

CampusBite integrates Google's Gemini API to provide food recommendations based on student preferences.

### 10.1 Workflow

1. Student submits food preferences.
2. Backend validates the request.
3. Backend retrieves available menu items from PostgreSQL.
4. Gemini receives the preferences and available-menu context.
5. Gemini returns a structured response.
6. Backend validates returned food names against the available menu.
7. Recommendation history is stored in MongoDB.
8. Student sees the recommendations.
9. Management Application can access saved recommendation history where supported.

### 10.2 Prompt Engineering Requirements

The AI prompt is designed to:

- Recommend only available menu items.
- Consider vegetarian and non-vegetarian preferences.
- Avoid inventing food names.
- Avoid inventing food prices.
- Return a limited number of recommendations.
- Provide a short explanation for each recommendation.
- Follow the expected structured response format.

### 10.3 AI Output Validation

AI output must be validated by the backend before being displayed or stored.

The validation logic checks:

- Whether the recommendation format is valid.
- Whether recommended food items exist in the available menu.
- Whether the items are available.
- Whether recommendations match the specified dietary preference.
- Whether the recommendation count is within the allowed limit.

### 10.4 AI Evaluation Tests

Automated tests cover the recommendation evaluation logic, including:

1. Accepting vegetarian recommendations.
2. Rejecting non-vegetarian food for vegetarian preferences.
3. Rejecting unavailable food items.
4. Rejecting invented food names.
5. Accepting valid non-vegetarian recommendations.
6. Rejecting more than three recommendations.
7. Rejecting invalid AI recommendation formats.

These tests validate recommendation rules locally without requiring a live Gemini API response.

---

## 11. Payment Requirements and Current Status

Razorpay Test Mode is integrated into CampusBite.

The backend is responsible for:

- Creating Razorpay payment orders.
- Storing payment-related identifiers.
- Verifying payment signatures.
- Updating local payment and order statuses after successful verification.

### Payment Workflow

```text id="m6c0ss"
Student Confirms Order
         |
         v
Backend Creates Pending Order
         |
         v
Backend Creates Razorpay Order
         |
         v
Razorpay Checkout
         |
         v
Student Completes Payment
         |
         v
Backend Verifies Signature
         |
         v
Payment Verified
         |
         v
Order Status = PLACED
```

### Current Testing Status

The Razorpay integration has been implemented and a previous test order successfully completed the payment and order-status workflow.

However, a more recent test returned:

```text id="c0k5nn"
HTTP 400
BAD_REQUEST_ERROR: Access Denied
```

during Razorpay payment-order creation.

Therefore, the complete payment flow needs to be re-tested after resolving the provider or credential issue.

The project currently uses Razorpay Test Mode and is not yet confirmed as production-ready for real payments.

---

## 12. JavaScript Concepts and React Implementation

CampusBite includes practical demonstrations of important JavaScript and React concepts.

### 12.1 JavaScript Closures

A closure-based cart action counter is implemented in the Student Application.

The implementation uses:

- A closure to maintain a private counter.
- React `useRef` to retain the closure function instance across renders.
- React `useState` to display the updated counter value.

The counter tracks add-to-cart actions.

### 12.2 Reusable React Components

The project contains a reusable `FoodCard` component.

It receives food information through props and displays the item name and price.

This helps reduce duplicate UI code and improves maintainability.

### 12.3 Event Loop

The JavaScript concepts demonstration explains:

- Call stack.
- Synchronous execution.
- Asynchronous operations.
- Microtask queue.
- Callback queue.
- Event loop.

### 12.4 Hoisting

The demonstration explains how JavaScript handles variable and function declarations, including differences between `var`, `let` and `const`.

### 12.5 Promises and Callbacks

The project demonstrates asynchronous programming concepts, including:

- Callback functions.
- Promise creation.
- Promise resolution and rejection.
- `.then()`.
- `.catch()`.
- Async and await.

---

## 13. Security Requirements

CampusBite applies multiple security measures.

### 13.1 Password Hashing

Passwords are hashed using bcryptjs before storage.

### 13.2 JWT Authentication

JWT tokens are used to authenticate users and protect restricted API operations.

### 13.3 Role-Based Authorization

The system distinguishes between student and staff roles.

Staff-only operations must be protected by backend role checks.

Complete authorization coverage across every management endpoint must be verified before production use.

### 13.4 Input Sanitization

Input-sanitization middleware is present in the backend.

It uses `sanitize-html` to remove unsafe HTML content from user-controlled input.

The middleware also handles nested objects and arrays.

### 13.5 Rate Limiting

The project uses `express-rate-limit` to reduce repeated authentication requests.

The current authentication limiter is configured with:

- A 15-minute time window.
- A maximum of 10 requests within that window.

### 13.6 Payment Verification

Payment information is verified on the backend using the Razorpay payment signature.

### 13.7 AI Validation

AI-generated responses are checked against the available menu and expected response structure.

### 13.8 Environment Variables

Sensitive values such as database credentials, API keys and JWT secrets are stored in environment variables.

They must not be committed to GitHub or exposed in frontend source code.

---

## 14. Testing and Quality Assurance

CampusBite uses automated backend tests and frontend build verification.

### 14.1 Backend Automated Tests

The project uses the built-in Node.js test runner.

The backend test command is:

```powershell
npm test
```

The test files are:

```text id="n2z8jj"
tests/
├── aiEvaluation.test.js
└── sanitizeInput.test.js
```

### 14.2 AI Evaluation Tests

The AI evaluation test file checks:

- Vegetarian recommendation validation.
- Non-vegetarian preference validation.
- Food availability validation.
- Rejection of invented food names.
- Recommendation count limits.
- Invalid AI response format handling.

### 14.3 Input Sanitization Tests

The sanitization test file checks:

- Removal of HTML and script tags.
- Sanitization of nested objects and arrays.

The sanitizer test import path has been corrected.

### 14.4 Latest Confirmed Test Results

The latest confirmed local backend test execution produced:

```text id="rj12n4"
Total Tests: 9
Passed: 9
Failed: 0
```

All seven AI evaluation tests and both input-sanitization tests passed in that run.

### 14.5 Frontend Build

The Student Application production build completed successfully in the latest confirmed build.

The build command is:

```powershell
npm run build
```

### 14.6 Continuous Integration

The project contains a GitHub Actions workflow:

```text id="7fk3hj"
.github/workflows/backend-ci.yml
```

The existing workflow installs backend dependencies and performs JavaScript syntax checks.

The local automated test suite is available through `npm test`. Running the complete test suite in GitHub Actions still needs to be verified or added to the workflow.

---

## 15. Project Scope and Implementation Status

### 15.1 Implemented or Present

The following components and features have been implemented or are present in the project:

- Separate Student and Management applications.
- Student registration and login.
- Password hashing.
- JWT authentication.
- Menu browsing.
- Cart functionality.
- Pickup-slot functionality.
- Order creation.
- Order status management.
- PostgreSQL integration.
- MongoDB Atlas integration.
- Gemini AI recommendation integration.
- AI recommendation evaluation logic.
- AI recommendation history functionality.
- Razorpay Test Mode integration.
- Closure-based cart action counter.
- Reusable FoodCard component.
- JavaScript concepts demonstration page.
- Input-sanitization middleware.
- AI evaluation automated tests.
- Input-sanitization automated tests.
- Nine locally passing backend test cases.
- GitHub Actions backend syntax-check workflow.

### 15.2 Not Yet Confirmed as Complete

The following areas require additional verification or work:

- Successful Razorpay end-to-end payment after the latest Access Denied error.
- Complete staff authentication and role-based authorization across all management operations.
- Automated execution of the test suite in GitHub Actions.
- Full end-to-end testing of both frontend applications.
- Production deployment.
- Complete production monitoring and logging.

---

## 16. Project Constraints and Assumptions

### 16.1 Constraints

- The application depends on internet connectivity for external services.
- Gemini API availability and usage limits may affect AI recommendations.
- Razorpay Test Mode is used for payment testing.
- Database services must be accessible for backend operations.
- Pickup slots have a limited order capacity.
- AI responses may require validation and error handling.

### 16.2 Assumptions

- Students have access to the Student Application.
- Cafe staff have access to the Management Application.
- The cafe menu is maintained by authorized staff.
- Students select from available pickup slots.
- Payment must be verified before an order is placed.
- The backend is responsible for validating important business rules.

---

## 17. Future Enhancements

The following improvements are planned for future versions:

1. Complete staff authentication and role-based access control.
2. Resolve and re-test Razorpay checkout.
3. Add payment refund and cancellation support.
4. Integrate walk-in and existing POS operations.
5. Add real-time order notifications.
6. Improve AI recommendations using previous order history.
7. Add more accurate food preparation time estimation.
8. Expand automated unit and integration tests.
9. Add end-to-end testing for both frontend applications.
10. Deploy the application to a cloud platform.
11. Add production monitoring and logging.
12. Improve order and sales analytics for cafe staff.

---

## 18. Acceptance Criteria

CampusBite will meet its main functional requirements when the following conditions are satisfied:

1. A student can register and log in.
2. Protected order creation rejects missing or invalid authentication.
3. Students can browse the menu and manage their cart.
4. Students can select an available pickup slot.
5. The backend validates menu availability and calculates order totals using database prices.
6. The order is not marked `PLACED` before successful payment verification.
7. Staff can view and update orders through the Management Application, subject to implemented access controls.
8. Food availability can be updated through the management functionality.
9. AI recommendations are checked against available menu items.
10. Conversation and recommendation records can be stored and retrieved.
11. Both frontend applications can communicate with the backend.
12. AI evaluation and sanitization tests pass.
13. The frontend production build completes successfully.
14. The backend automated test suite can be executed locally using `npm test`.

Payment production readiness, complete staff authorization coverage and full end-to-end testing require additional verification.

---

## 19. Conclusion

CampusBite is a university cafe pre-ordering system designed to reduce student waiting time and improve cafe order management.

The project uses two separate React applications connected to a shared Node.js and Express backend.

PostgreSQL handles structured transactional data, while MongoDB Atlas stores document-based information such as student accounts, conversations and AI recommendation history.

Gemini AI provides personalized food recommendations, and Razorpay supports online payment processing.

The project also incorporates important software engineering practices such as JWT authentication, password hashing, role-based authorization, input sanitization, rate limiting, reusable React components, JavaScript closures and automated testing.

CampusBite provides a modular foundation for improving the campus cafe ordering experience and adding further features in future versions.