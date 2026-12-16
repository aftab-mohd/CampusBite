# Product Requirements Document (PRD) — CampusBite

## 1. Project Overview

**Project Name:** CampusBite

**Project Type:** University Cafe Pre-Order System

CampusBite is a web-based food pre-ordering system designed to reduce waiting time at university cafes. Students can browse the menu, select food items, choose a pickup slot and pay online before collecting their orders.

The cafe management team uses a separate application to manage incoming orders, update preparation status and control food availability.

CampusBite also provides AI-powered food recommendations based on student preferences using Google's Gemini API.

## 2. Problem Statement

Students often spend a significant part of their lunch break waiting in cafe queues. This reduces the time available for eating and other activities.

CampusBite aims to reduce waiting time by allowing students to order and pay before reaching the cafe.

Students may also find it difficult to choose suitable food items. AI-powered recommendations help students discover available menu items based on their preferences.

## 3. Project Objectives

- Reduce student waiting time.
- Allow students to place food orders online.
- Display available food items.
- Provide pickup time slots.
- Support online payments.
- Help cafe staff manage pre-orders.
- Provide order status updates.
- Allow staff to control food availability.
- Provide AI-powered food recommendations.
- Store conversation and recommendation history in MongoDB.

## 4. Target Users

### Students

Students use the Student Application to:

- Browse food items.
- View food prices and availability.
- Add items to their cart.
- Select a pickup slot.
- Place pre-orders.
- Pay through Razorpay.
- View order confirmation.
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
| FR-01 | Display available menu items. |
| FR-02 | Organize food items by category. |
| FR-03 | Display item prices and descriptions. |
| FR-04 | Allow students to manage their cart. |
| FR-05 | Display the cart total. |
| FR-06 | Display available pickup slots. |
| FR-07 | Allow students to place pre-orders. |
| FR-08 | Integrate Razorpay Test Mode payments. |
| FR-09 | Display order confirmation after successful payment. |
| FR-10 | Provide AI-powered food recommendations based on student preferences. |
| FR-11 | Display AI recommendation explanations. |
| FR-12 | Provide navigation between the home page and AI recommendations page. |

### 5.2 Management Application

| ID | Requirement |
|---|---|
| FR-13 | Display dashboard order statistics. |
| FR-14 | Display incoming orders. |
| FR-15 | Allow staff to view order details. |
| FR-16 | Allow staff to accept orders. |
| FR-17 | Allow staff to update preparation status. |
| FR-18 | Allow staff to mark orders as ready. |
| FR-19 | Allow staff to mark orders as collected. |
| FR-20 | Allow staff to update food availability. |
| FR-21 | Display order placement and pickup times. |
| FR-22 | Display saved AI recommendation history. |

### 5.3 Backend and Database

| ID | Requirement |
|---|---|
| FR-23 | Store menu information in PostgreSQL. |
| FR-24 | Store orders and order items in PostgreSQL. |
| FR-25 | Store payment information in PostgreSQL. |
| FR-26 | Manage pickup slot capacity. |
| FR-27 | Maintain order status history. |
| FR-28 | Validate food availability before order creation. |
| FR-29 | Prevent order placement when payment is unsuccessful. |
| FR-30 | Store conversation documents in MongoDB. |
| FR-31 | Store AI recommendation history in MongoDB. |
| FR-32 | Provide REST APIs for conversation CRUD operations. |
| FR-33 | Provide REST APIs for AI recommendations. |
| FR-34 | Validate AI-generated recommendations against available menu items. |
| FR-35 | Handle invalid requests and server errors using appropriate HTTP status codes. |

## 6. Non-Functional Requirements

- **Performance:** Menu, order and recommendation information should load within a reasonable time.
- **Reliability:** Orders and payment records should be stored in PostgreSQL, while conversation and recommendation records are stored in MongoDB.
- **Usability:** Both applications should have simple and understandable interfaces.
- **Security:** Sensitive configuration and API secrets must remain on the backend.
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
| AI Model | Google Gemini |
| AI SDK | @google/genai |
| Payment Gateway | Razorpay Test Mode |
| Middleware | CORS, Express JSON, error-handling middleware |
| Environment Configuration | dotenv |
| Version Control | Git, GitHub |

## 8. Order Workflow

The expected order lifecycle is:

```text
Student Browses Menu
        ↓
Adds Items to Cart
        ↓
Selects Pickup Slot
        ↓
Creates Order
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

Production payment deployment requires additional verification and security hardening.

## 11. Project Scope

### Included in Current Implementation

- Separate Student and Management Applications.
- Menu browsing and food availability.
- Shopping cart.
- Pickup slot selection and capacity management.
- Online pre-order creation.
- Razorpay Test Mode payment integration.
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
- Express middleware and centralized error handling.
- Environment variable and secrets management.

### Not Included in Current Implementation

- Walk-in order management.
- Integration with the cafe's existing POS software.
- Student login and authentication.
- Production payment processing.
- Automatic SMS or email notifications.
- Production deployment.

Walk-in orders continue to be handled by the cafe's existing POS system.

## 12. Future Enhancements

- Student and staff authentication.
- Role-based authorization.
- Production Razorpay integration.
- Refund and cancellation functionality.
- Walk-in order integration.
- Real-time notifications.
- Kitchen workload management.
- Improved AI recommendations using previous order history.
- AI recommendation buttons connected directly to the cart.
- Cloud deployment and production monitoring.

## 13. Project Success Criteria

The project is considered functionally successful when:

1. Students can browse the menu.
2. Students can add items to their cart.
3. Students can select an available pickup slot.
4. Students can create a pre-order.
5. Students can complete a test payment.
6. Staff can view incoming orders.
7. Staff can update order statuses.
8. Staff can manage food availability.
9. Order and payment information is stored in PostgreSQL.
10. Students can receive AI-powered food recommendations.
11. AI recommendations are validated against available menu items.
12. Conversation and recommendation records can be stored in MongoDB.
13. Management staff can view saved recommendation history.
14. Student-side navigation works using React Router.
15. Backend APIs return appropriate error responses.
16. Both applications communicate successfully with the backend.

## 14. Current Project Status

The core CampusBite pre-order workflow has been implemented and tested locally.

The Student Application and Management Application communicate with the Express backend. PostgreSQL stores menu, order and payment information. MongoDB Atlas stores conversation and AI recommendation records. Gemini API generates food recommendations based on student preferences and available menu items.

Razorpay Test Mode supports payment testing, and React Router provides student-side page navigation.

Authentication, walk-in integration, production payment processing and cloud deployment remain future enhancements.