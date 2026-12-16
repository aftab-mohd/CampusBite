# Low-Level Design (LLD) — CampusBite

## 1. Repository Structure

```text
CampusBite/
├── .gitignore
├── PRD.md
├── HLD.md
├── LLD.md
│
├── backend/
│   ├── config/
│   │   ├── db.js
│   │   └── mongodb.js
│   ├── database/
│   │   └── schema.sql
│   ├── models/
│   │   ├── Conversation.js
│   │   └── FoodRecommendation.js
│   ├── routes/
│   │   ├── conversationRoutes.js
│   │   └── aiRoutes.js
│   ├── services/
│   │   └── geminiService.js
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
│       │   └── AIRecommendations.tsx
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

Note: The structure shows the main application files. `.env` files contain private configuration and must not be committed to GitHub.

## 2. Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Student Frontend | React, TypeScript, Vite | Student ordering interface |
| Client-side Routing | React Router | Navigation between frontend pages |
| Management Frontend | React, TypeScript, Vite | Cafe management interface |
| Backend | Node.js, Express.js | REST API and business logic |
| Relational Database | PostgreSQL | Menu, orders, payments and pickup slots |
| PostgreSQL Driver | pg | PostgreSQL database connectivity |
| NoSQL Database | MongoDB Atlas | Conversation and AI recommendation storage |
| ODM | Mongoose | MongoDB schema modeling and database operations |
| AI Integration | Google Gemini API | Personalized food recommendations |
| AI SDK | @google/genai | Communication with Gemini |
| Payment Gateway | Razorpay Test Mode | Online payment processing |
| Middleware | CORS, express.json, dotenv | Request handling and configuration |
| Version Control | Git and GitHub | Source code management |

## 3. Backend API Specification

Backend base URL during local development:

`http://localhost:5000`

### 3.1 Menu APIs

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

### 3.2 Order APIs

#### GET /api/orders

Purpose: Retrieve orders and their associated items.

#### GET /api/orders/:id

Purpose: Retrieve detailed information about a particular order.

#### POST /api/orders

Purpose: Create a student pre-order.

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

Validation:
- Items must be provided.
- Menu item IDs must be valid.
- Quantities must be positive whole numbers.
- Food items must be available.
- Pickup slot must exist and be open.
- Pickup slot must have remaining capacity.

The backend calculates the order total using database prices.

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

### 3.3 Pickup Slot APIs

#### GET /api/pickup-slots

Purpose: Retrieve future open pickup slots with available capacity.

Response includes:
- Slot ID
- Start time
- End time
- Maximum orders
- Booked orders
- Remaining orders

#### POST /api/pickup-slots

Purpose: Create a pickup slot.

Request body:

```json
{
  "start_at": "2026-12-15T14:00:00",
  "end_at": "2026-12-15T14:15:00",
  "max_orders": 10
}
```

Each customer order counts as one slot booking, regardless of the number of food items.

### 3.4 Payment APIs

#### POST /api/payments/create-order

Purpose: Create a Razorpay payment order.

Request body:

```json
{
  "order_id": 1
}
```

The backend retrieves the amount from PostgreSQL and creates a Razorpay order in INR.

#### POST /api/payments/verify

Purpose: Verify the Razorpay payment and update the CampusBite payment record.

The backend receives:
- campusbite_order_id
- razorpay_order_id
- razorpay_payment_id
- razorpay_signature

The backend verifies the payment signature and checks the payment details with Razorpay before updating the payment status.

After successful verification:
- Payment status becomes `SUCCESS`.
- CampusBite order status becomes `PLACED`.

### 3.5 MongoDB Conversation APIs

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

### 3.6 AI Recommendation APIs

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
| users | Stores user information |
| menu_items | Stores menu items and availability |
| pickup_slots | Stores pickup schedules and capacity |
| orders | Stores customer order information |
| order_items | Stores individual food items in orders |
| payments | Stores payment information |
| kitchen_load | Stores kitchen workload information |
| order_events | Stores order status history |

### 4.2 PostgreSQL Relationships

- One order can contain multiple order items.
- One order can have a payment record.
- One pickup slot can be associated with multiple orders.
- One menu item can appear in multiple order items.
- One order can have multiple order status events.

Primary keys and foreign keys maintain relational integrity.

SQL JOIN operations are used to retrieve related information from orders, order_items and menu_items.

### 4.3 MongoDB Collections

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

Mongoose schemas define the document structure and validation rules.

## 5. Order and Payment Data Models

### Order

Important fields:
- id
- order_number
- user_id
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
- Fetch and display menu items.
- Organize menu items by categories.
- Add and remove cart items.
- Calculate cart totals.
- Fetch available pickup slots.
- Submit pre-orders.
- Open Razorpay Checkout.
- Display order confirmation.
- Collect student preferences for AI recommendations.
- Display Gemini-generated recommendations.

### Client-side Routing

React Router is used for navigation.

Configured routes:

| Route | Page |
|---|---|
| `/` | Student Home Page |
| `/ai-recommendations` | AI Recommendations Page |

`BrowserRouter`, `Routes`, `Route` and `Link` provide client-side navigation.

### React Concepts Used

- Components and component composition.
- Props for passing data between components.
- `useState` for managing application state.
- `useEffect` for loading data and handling side effects.
- Async/await for API requests.
- Conditional rendering for loading, error and success states.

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
- Route-not-found middleware — returns HTTP 404 for undefined routes.
- Centralized error-handling middleware — handles errors passed to Express error handling.

### HTTP Status Codes

| Status Code | Meaning | Example |
|---|---|---|
| 200 | OK | Successful GET or update |
| 201 | Created | Conversation created |
| 400 | Bad Request | Invalid input |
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

These concepts help explain how JavaScript handles asynchronous backend and frontend operations.

## 10. Security Considerations

- Database credentials are stored in environment variables.
- Razorpay credentials are stored in backend environment variables.
- Gemini API keys are stored in backend environment variables.
- `.env` files are excluded from Git.
- Secret keys are never included in frontend code.
- Backend calculates order amounts using database prices.
- Payment verification is performed on the backend.
- PostgreSQL transactions protect order creation and pickup slot capacity checks.

The current payment integration uses Razorpay Test Mode. Authentication, authorization, additional payment controls and production monitoring are required before production deployment.

## 11. Testing Performed

The following features and workflows have been tested:

1. Retrieving all 58 menu items.
2. Retrieving individual menu items.
3. Creating student pre-orders.
4. Saving orders and order items in PostgreSQL.
5. Checking pickup slot availability and capacity.
6. Updating food availability.
7. Creating Razorpay Test Mode payment orders.
8. Verifying Razorpay test payments.
9. Updating order status through the preparation workflow.
10. Marking orders as collected.
11. Viewing orders in the Management App.
12. Creating, retrieving, updating and deleting MongoDB conversations.
13. Generating Gemini AI food recommendations.
14. Saving AI recommendation history in MongoDB.
15. Displaying AI recommendations in the Student App.
16. Displaying saved recommendations in the Management App.
17. Testing React Router navigation.
18. Testing API input validation and HTTP error responses.
19. Testing route-not-found middleware.
20. Checking backend and frontend application availability.
21. Checking Git ignore rules for backend environment variables.

## 12. Future Improvements

- Student and staff authentication.
- Role-based authorization.
- Production payment verification and refund handling.
- Walk-in order management.
- Email and SMS notifications.
- Improved AI recommendations using order history.
- AI recommendation buttons connected directly to the cart.
- Cloud deployment and production monitoring.
- Automated backend and frontend testing.