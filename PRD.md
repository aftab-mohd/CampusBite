# Product Requirements Document (PRD) — CampusBite

**Document Status:** Updated 29 December 2026

## 1. Project Overview

CampusBite is a university cafe pre-ordering system. Students use a dedicated web application to browse the menu, add food to a cart, select a pickup slot and create an order for online payment.

Cafe staff use a separate Management Application to view orders, update preparation status and manage food availability.

The system also provides AI food recommendations using Google's Gemini API.

PostgreSQL stores structured menu, order, pickup-slot and payment data. MongoDB Atlas stores student account information, conversations and recommendation history.

## 2. Problem Statement

Students may spend a large part of their lunch break waiting in cafe queues. CampusBite aims to reduce this waiting time by allowing students to order in advance and choose a pickup slot.

It also helps cafe staff organize incoming pre-orders and manage food preparation more efficiently.

## 3. Objectives

- Reduce student waiting time through advance ordering.
- Provide student registration and login.
- Display menu items, prices and availability.
- Support cart management and pickup-slot selection.
- Create authenticated pre-orders.
- Support online payment through Razorpay.
- Allow staff to manage orders and food availability through a separate application.
- Provide AI food recommendations based on student preferences.
- Store conversation and recommendation history.
- Apply input validation, password hashing and JWT authentication.

## 4. Target Users

### 4.1 Students

Students can:

- Register and log in.
- Browse menu items, categories and prices.
- Check food availability.
- Add items to and manage their cart.
- Select an available pickup slot.
- Place a pre-order.
- Proceed to online payment.
- View order status.
- Request AI food recommendations.

### 4.2 Cafe Staff

Cafe staff can:

- View dashboard information.
- View incoming orders.
- View order details and pickup information.
- Accept orders.
- Update preparation status.
- Mark orders as ready or collected.
- Change menu-item availability.
- View saved AI recommendation history.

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
| FR-15 | Staff can view dashboard statistics and incoming orders. |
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
| FR-27 | Conversation APIs support CRUD operations. |
| FR-28 | Invalid requests and server errors return suitable HTTP responses. |
| FR-29 | Incoming request data is processed by input-sanitization middleware where configured. |

## 6. Non-Functional Requirements

### Security
- Passwords must be hashed before storage.
- JWT authentication must protect restricted operations.
- API rate limiting must help prevent abuse.
- Environment variables must be used for sensitive credentials.
- User input must be validated and sanitized where appropriate.

### Usability
- The interface should be simple and easy to understand.
- Students should be able to place orders with minimal steps.
- Staff should be able to update order statuses easily.

### Reliability
- Order and payment information should be stored reliably.
- The backend should validate order information before processing.
- Errors should be handled appropriately.

### Maintainability
- Student and Management applications must remain separate.
- Backend routes and middleware should be organized into separate modules.
- The project should use Git and GitHub for version control.

## 7. Technology Stack

| Component | Technology |
|---|---|
| Student Frontend | React, TypeScript, Vite |
| Management Frontend | React, TypeScript, Vite |
| Backend | Node.js, Express.js |
| Relational Database | PostgreSQL |
| Document Database | MongoDB Atlas |
| ODM | Mongoose |
| Authentication | JWT |
| Password Hashing | bcryptjs |
| AI Integration | Google Gemini API |
| Payment Gateway | Razorpay Test Mode |
| API Testing | Manual API testing and Node.js test runner |
| Version Control | Git and GitHub |
| CI | GitHub Actions |

## 8. Order Workflow

The order workflow is:

1. Student logs in.
2. Student browses the menu.
3. Student adds food items to the cart.
4. Student selects a pickup slot.
5. Student creates an authenticated order.
6. The order starts with PENDING_PAYMENT status.
7. Student attempts payment through Razorpay.
8. Backend verifies payment information.
9. After successful verification, the order becomes PLACED.
10. Staff accepts the order.
11. Staff updates the order to PREPARING.
12. Staff marks the order READY.
13. Student collects the order.
14. Staff marks the order COLLECTED.

Order status flow:

PENDING_PAYMENT → PLACED → ACCEPTED → PREPARING → READY → COLLECTED

The backend must verify successful payment before an order is moved to PLACED.

## 9. AI Recommendation Workflow

1. Student submits food preferences.
2. Backend validates the request.
3. Backend retrieves available menu items from PostgreSQL.
4. Gemini receives the preferences and available-menu context.
5. Gemini returns a structured response.
6. Backend validates returned food names against the available menu.
7. Recommendation history is stored in MongoDB.
8. Student sees the recommendations.
9. Management App can access saved recommendation history.

The AI prompt is designed to:
- Recommend only available menu items.
- Consider vegetarian and non-vegetarian preferences.
- Avoid inventing food names and prices.
- Return structured recommendation data.

AI output must be validated by the backend before being displayed or stored.

## 10. Payment Requirements and Current Status

Razorpay Test Mode is integrated into CampusBite.

The backend is responsible for:
- Creating Razorpay payment orders.
- Storing payment-related identifiers.
- Verifying payment signatures.
- Updating local payment and order statuses after successful verification.

**Current testing note:**

A recent test returned HTTP 400 `BAD_REQUEST_ERROR: Access Denied` during Razorpay payment-order creation.

Therefore, the complete payment flow needs to be re-tested after resolving the provider or credential issue.

## 11. JavaScript Concepts and Testing

### JavaScript Closure

A closure-based cart action counter is implemented in the Student App.

The implementation uses:
- A closure to maintain a private counter.
- React `useRef` to retain the closure function instance across renders.
- React `useState` to display the updated counter value.

### Input Sanitization

Input-sanitization middleware is present in the backend project.

It is intended to clean user-controlled input before it reaches application logic.

### Automated Testing

A Node.js built-in test file has been added for input-sanitization behavior.

The test currently has an unresolved module import path. It must not be described as passing until the path is corrected and the test is successfully executed.

### Frontend Build

The Student App production build completed successfully in the latest reported build.

### Continuous Integration

The existing GitHub Actions backend workflow installs dependencies and performs JavaScript syntax checks.

The workflow should be updated to run the automated test suite after the test import issue is fixed.

## 12. Project Scope

### Implemented or Present

- Separate Student and Management applications.
- Student registration and login.
- Password hashing.
- JWT authentication.
- Menu browsing.
- Cart functionality.
- Pickup-slot functionality.
- Order creation and order status management.
- PostgreSQL integration.
- MongoDB Atlas integration.
- Gemini AI recommendation integration.
- AI recommendation history.
- Razorpay Test Mode integration.
- Closure-based cart action counter.
- Input-sanitization middleware.
- Automated sanitizer test file.
- GitHub Actions backend syntax-check workflow.

### Not Yet Confirmed as Complete

- Successful Razorpay end-to-end payment after the reported Access Denied error.
- Complete staff authentication and role-based authorization across all management operations.
- Passing automated sanitizer test suite.
- Full end-to-end automated testing.
- Production deployment.

## 13. Future Enhancements

- Complete staff authentication and role-based access control.
- Resolve and re-test Razorpay checkout.
- Add refund and cancellation support.
- Integrate walk-in/POS operations.
- Add real-time notifications.
- Improve AI recommendations using order history.
- Expand automated unit and integration tests.
- Deploy the application to a cloud platform.
- Add production monitoring.

## 14. Acceptance Criteria

1. A student can register and log in.
2. Protected order creation rejects missing or invalid authentication.
3. Students can browse the menu and manage their cart.
4. Students can select an available pickup slot.
5. The backend validates availability and calculates order totals.
6. The order is not marked placed before payment verification.
7. Staff can view and update orders through the Management App, subject to implemented access controls.
8. Food availability can be updated.
9. AI recommendations are checked against available menu items.
10. Conversation and recommendation records can be stored and retrieved.
11. Both frontend applications can communicate with the backend.
12. Automated tests pass after the sanitizer test import path is corrected.