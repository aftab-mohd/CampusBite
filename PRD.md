# Product Requirements Document (PRD) — CampusBite

## 1. Project Overview

**Project Name:** CampusBite

**Project Type:** University Cafe Pre-Order System

CampusBite is a web-based food pre-ordering system designed to reduce waiting time at university cafes. Students can browse the menu, select food items, choose a pickup slot and pay online before collecting their orders.

The cafe management team uses a separate application to manage incoming orders, update preparation status and control food availability.

## 2. Problem Statement

Students often spend a significant part of their lunch break waiting in cafe queues. This reduces the time available for eating and other activities.

CampusBite aims to reduce this waiting time by allowing students to order and pay before reaching the cafe.

## 3. Project Objectives

- Reduce student waiting time.
- Allow students to place food orders online.
- Display available food items.
- Provide pickup time slots.
- Support online payments.
- Help cafe staff manage pre-orders.
- Provide order status updates.
- Allow staff to control food availability.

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

### 5.2 Management Application

| ID | Requirement |
|---|---|
| FR-10 | Display dashboard order statistics. |
| FR-11 | Display incoming orders. |
| FR-12 | Allow staff to view order details. |
| FR-13 | Allow staff to accept orders. |
| FR-14 | Allow staff to update preparation status. |
| FR-15 | Allow staff to mark orders as ready. |
| FR-16 | Allow staff to mark orders as collected. |
| FR-17 | Allow staff to update food availability. |
| FR-18 | Display order placement and pickup times. |

### 5.3 Backend and Database

| ID | Requirement |
|---|---|
| FR-19 | Store menu information in PostgreSQL. |
| FR-20 | Store orders and order items. |
| FR-21 | Store payment information. |
| FR-22 | Manage pickup slot capacity. |
| FR-23 | Maintain order status history. |
| FR-24 | Validate food availability before order creation. |
| FR-25 | Prevent order placement when payment is unsuccessful. |

## 6. Non-Functional Requirements

- **Performance:** Menu and order information should load within a reasonable time.
- **Reliability:** Orders and payment records should be stored in PostgreSQL.
- **Usability:** Both applications should have simple and understandable interfaces.
- **Security:** Sensitive configuration and API secrets must remain on the backend.
- **Maintainability:** Student and management applications should remain separate.
- **Scalability:** The backend should support future features and additional users.

## 7. Technology Stack

| Component | Technology |
|---|---|
| Student Frontend | React, TypeScript, Vite |
| Management Frontend | React, TypeScript, Vite |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Payment Gateway | Razorpay |
| Database Driver | pg |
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

## 9. Payment Requirements

- Razorpay is used for online payment processing.
- The current implementation uses Razorpay Test Mode.
- Payment orders are created through the backend.
- Payment signatures are verified by the backend.
- Successful payment updates the payment record.
- The order is moved to `PLACED` after successful verification.

Production payment deployment requires additional verification and security hardening.

## 10. Project Scope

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

### Not Included in Current Implementation

- Walk-in order management.
- Integration with the cafe's existing POS software.
- Student login and authentication.
- Production payment processing.
- Automatic SMS or email notifications.
- AI-based food recommendations.

Walk-in orders continue to be handled by the cafe's existing POS system.

## 11. Future Enhancements

- Student and staff authentication.
- Production Razorpay integration.
- Refund and cancellation functionality.
- Walk-in order integration.
- Real-time notifications.
- Kitchen workload management.
- AI-based recommendations.
- Cloud deployment.

## 12. Project Success Criteria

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
10. The complete pre-order workflow works successfully from ordering to collection.

## 13. Current Project Status

The core CampusBite pre-order workflow has been implemented and tested locally. Both applications communicate with the Express backend, PostgreSQL stores application data, and Razorpay Test Mode supports payment testing.

Authentication, walk-in integration and production deployment remain future enhancements.
