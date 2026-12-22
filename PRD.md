# Product Requirements Document (PRD) — CampusBite

## 1. Project Overview

**Project Name:** CampusBite

**Project Type:** University Cafe Pre-Order System

CampusBite is a web-based food pre-ordering system designed to reduce waiting time at university cafes. Students can register, log in, browse the menu, select food items, choose a pickup slot and place orders for online payment before collecting their food.

The cafe management team uses a separate application to manage incoming pre-orders, update preparation status and control food availability.

CampusBite also provides AI-powered food recommendations based on student preferences using Google's Gemini API.

The system uses PostgreSQL for relational data and MongoDB Atlas for student authentication, conversations and AI recommendation history.

## 2. Problem Statement

Students often spend a significant part of their lunch break waiting in cafe queues. This reduces the time available for eating and other activities.

CampusBite aims to reduce waiting time by allowing students to order in advance, select a pickup slot and pay online before reaching the cafe.

Students may also find it difficult to choose suitable food items. AI-powered recommendations help students discover available menu items based on their preferences.

## 3. Project Objectives

- Reduce student waiting time.
- Provide student registration and login.
- Allow students to place food orders online.
- Display available food items and prices.
- Provide pickup time slots with capacity management.
- Integrate online payments through Razorpay.
- Help cafe staff manage pre-orders.
- Provide order status updates.
- Allow staff to control food availability.
- Provide AI-powered food recommendations.
- Store conversation and recommendation history in MongoDB.
- Maintain separate Student and Management Applications.

## 4. Target Users

### Students

Students use the Student Application to:

- Register and log in.
- Browse food items.
- View food prices and availability.
- Add items to their cart.
- Select a pickup slot.
- Place pre-orders.
- Proceed to online payment.
- View order confirmation after successful payment.
- Enter food preferences.
- Receive AI-generated food recommendations.

### Cafe Management Staff

Staff use the Management Application to:

- View dashboard statistics.
- View incoming pre-orders.
- Check order details.
- Accept orders.
- Update preparation status.
- Mark orders as ready.
- Mark orders as collected.
- Update food availability.
- View saved AI recommendation history.

## 5. Functional Requirements

### 5.1 Student Application

| ID | Requirement |
|---|---|
| FR-01 | Allow students to register an account. |
| FR-02 | Allow registered students to log in. |
| FR-03 | Authenticate students using JWT tokens. |
| FR-04 | Display available menu items. |
| FR-05 | Organize food items by category. |
| FR-06 | Display item prices and descriptions. |
| FR-07 | Allow students to manage their cart. |
| FR-08 | Display the cart total. |
| FR-09 | Display available pickup slots. |
| FR-10 | Allow authenticated students to place pre-orders. |
| FR-11 | Integrate Razorpay Test Mode payments. |
| FR-12 | Display order confirmation after successful payment verification. |
| FR-13 | Provide AI-powered food recommendations based on student preferences. |
| FR-14 | Display AI recommendation explanations. |
| FR-15 | Provide navigation between the home, login and AI recommendations pages. |

### 5.2 Management Application

| ID | Requirement |
|---|---|
| FR-16 | Display dashboard order statistics. |
| FR-17 | Display incoming orders. |
| FR-18 | Allow staff to view order details. |
| FR-19 | Allow staff to accept orders. |
| FR-20 | Allow staff to update preparation status. |
| FR-21 | Allow staff to mark orders as ready. |
| FR-22 | Allow staff to mark orders as collected. |
| FR-23 | Allow staff to update food availability. |
| FR-24 | Display order placement and pickup times. |
| FR-25 | Display saved AI recommendation history. |

### 5.3 Backend and Database

| ID | Requirement |
|---|---|
| FR-26 | Store menu information in PostgreSQL. |
| FR-27 | Store orders and order items in PostgreSQL. |
| FR-28 | Store payment information in PostgreSQL. |
| FR-29 | Manage pickup slot capacity. |
| FR-30 | Maintain order status history. |
| FR-31 | Validate food availability before order creation. |
| FR-32 | Require valid student authentication for protected order creation. |
| FR-33 | Prevent order placement when payment is unsuccessful. |
| FR-34 | Store student authentication information in MongoDB. |
| FR-35 | Store conversation documents in MongoDB. |
| FR-36 | Store AI recommendation history in MongoDB. |
| FR-37 | Provide REST APIs for authentication. |
| FR-38 | Provide REST APIs for conversation CRUD operations. |
| FR-39 | Provide REST APIs for AI recommendations. |
| FR-40 | Validate AI-generated recommendations against available menu items. |
| FR-41 | Handle invalid requests and server errors using appropriate HTTP status codes. |

## 6. Non-Functional Requirements

- **Performance:** Menu, order and recommendation information should load within a reasonable time.
- **Reliability:** Orders and payment records should be stored in PostgreSQL, while student accounts, conversations and recommendation records are stored in MongoDB.
- **Usability:** Both applications should have simple and understandable interfaces.
- **Security:** Sensitive configuration and API secrets must remain on the backend.
- **Authentication:** Student accounts must be authenticated before accessing protected operations.
- **Password Security:** Student passwords must be hashed before storage.
- **Maintainability:** Student and management applications should remain separate.
- **Scalability:** The backend should support future features and additional users.
- **Data Validation:** User inputs and AI-generated recommendations should be validated before processing or storage.
- **Error Handling:** API failures should return meaningful JSON error responses with appropriate HTTP status codes.

## 7. Technology Stack

| Component | Technology |
|---|---|
| Student Frontend | React, TypeScript, Vite |
| Client-side Routing | React Router |
| Management Frontend | React, TypeScript, Vite |
| Backend | Node.js, Express.js |
| Relational Database | PostgreSQL |
| NoSQL Database | MongoDB Atlas |
| Database Driver | pg |
| MongoDB ODM | Mongoose |
| Authentication | JSON Web Token (JWT) |
| Password Hashing | bcryptjs |
| AI Model | Google Gemini |
| AI SDK | @google/genai |
| Payment Gateway | Razorpay Test Mode |
| Middleware | CORS, Express JSON, authentication and error-handling middleware |
| Environment Configuration | dotenv |
| Version Control | Git, GitHub |

## 8. Order Workflow

The expected order lifecycle is:

```text
Student Registers or Logs In
        ↓
Browses Menu
        ↓
Adds Items to Cart
        ↓
Selects Pickup Slot
        ↓
Creates Authenticated Order
        ↓
Creates Razorpay Payment Order
        ↓
Completes Online Payment
        ↓
Payment Verified
        ↓
Order Placed
        ↓
Staff Accepts Order
        ↓
Preparing
        ↓
Ready for Pickup
        ↓
Collected
```

An order cannot move to `PLACED` until payment is successfully verified.

The current implementation creates orders with the initial status `PENDING_PAYMENT`.

## 9. AI Recommendation Workflow

CampusBite integrates Google's Gemini API to provide food recommendations.

Expected workflow:

```text
Student Enters Preferences
        ↓
Student Submits Request
        ↓
Backend Retrieves Available Menu
        ↓
Gemini API Receives Prompt
        ↓
Gemini Generates Structured JSON
        ↓
Backend Validates Recommendations
        ↓
Recommendations Saved in MongoDB
        ↓
Student Views Recommendations
        ↓
Management Views Recommendation History
```

### AI Requirements

- Recommendations must use the available menu.
- Unavailable food items must not be recommended.
- Student preferences should be considered.
- The AI should not invent menu items or prices.
- The response should follow the expected JSON structure.
- Recommendation history should be stored in MongoDB.

## 10. Payment Requirements

- Razorpay is used for online payment processing.
- The current implementation uses Razorpay Test Mode.
- Payment orders are created through the backend.
- Payment signatures and payment details are verified by the backend.
- Successful payment updates the payment record.
- The order is moved to `PLACED` after successful verification.
- Order amounts are calculated by the backend using database prices.

**Current implementation status:** Razorpay integration is present, but payment-order creation currently returns HTTP 400 with `BAD_REQUEST_ERROR: Access Denied`. Successful checkout and payment verification require further testing after this issue is resolved.

Production payment deployment requires additional verification and security hardening.

## 11. Project Scope

### Included in Current Implementation

- Separate Student and Management Applications.
- Student registration and login.
- Password hashing using bcryptjs.
- JWT-based student authentication.
- Protected student order creation.
- Menu browsing and food availability.
- Shopping cart.
- Pickup slot selection and capacity management.
- Online pre-order creation.
- Razorpay Test Mode integration.
- Order management and status updates.
- Order details and pickup time display.
- PostgreSQL database integration.
- MongoDB Atlas integration.
- MongoDB conversation CRUD operations.
- Gemini API integration.
- Prompt engineering and structured AI responses.
- AI-powered food recommendations.
- AI recommendation history storage.
- AI recommendation display in both applications.
- React Router client-side navigation.
- Express middleware and error handling.
- Environment variable and secrets management.

### Not Included in Current Implementation

- Walk-in order management.
- Integration with the cafe's existing POS software.
- Staff authentication and complete role-based authorization, unless separately implemented and verified.
- Production payment processing.
- Automatic SMS or email notifications.
- Production cloud deployment.

Walk-in orders continue to be handled by the cafe's existing POS system.

## 12. Future Enhancements

- Staff login and complete role-based authorization in the Management App.
- Production Razorpay integration.
- Refund and cancellation functionality.
- Walk-in order integration.
- Integration with the cafe's existing POS software.
- Real-time notifications.
- Kitchen workload management.
- Improved AI recommendations using previous order history.
- AI recommendation buttons connected directly to the cart.
- Cloud deployment and production monitoring.
- Automated backend and frontend testing.

## 13. Project Success Criteria

The project is considered functionally successful when:

1. Students can register and log in.
2. Student authentication works using JWT.
3. Students can browse the menu.
4. Students can add items to their cart.
5. Students can select an available pickup slot.
6. Authenticated students can create pre-orders.
7. Students can complete a successful test payment.
8. Staff can view incoming orders.
9. Staff can update order statuses.
10. Staff can manage food availability.
11. Order and payment information is stored in PostgreSQL.
12. Students can receive AI-powered food recommendations.
13. AI recommendations are validated against available menu items.
14. Conversation and recommendation records can be stored in MongoDB.
15. Management staff can view saved recommendation history.
16. Student-side navigation works using React Router.
17. Backend APIs return appropriate error responses.
18. Both applications communicate successfully with the backend.

## 14. Current Project Status

The CampusBite core pre-order workflow, separate Student and Management Applications, PostgreSQL integration, MongoDB Atlas integration, student registration and login, JWT-based authentication, and Gemini-powered food recommendation functionality have been implemented and tested locally to varying degrees.

Students can authenticate and submit protected order requests. The backend uses PostgreSQL to manage menu items, orders, order items, payments and pickup slots. MongoDB stores student account information, conversations and AI recommendation records.

The Management Application supports order viewing, order status updates and food availability management.

Razorpay Test Mode integration is implemented, but payment-order creation currently encounters an HTTP 400 `Access Denied` error. Therefore, successful end-to-end payment processing remains to be verified.

Walk-in integration, complete staff authentication and authorization, production payment processing, automated notifications and cloud deployment remain future work.