# High-Level Design (HLD) — CampusBite

**Document Status:** Updated 29 December 2026

## 1. Overview

CampusBite uses a client-server architecture with two separate React applications, a Node.js/Express backend, PostgreSQL, MongoDB Atlas and external Razorpay/Gemini services.

The system is divided into:

1. Student Application
2. Management Application
3. Backend API
4. PostgreSQL Database
5. MongoDB Atlas Database
6. External Services

## 2. System Architecture

```text
+--------------------------+       +---------------------------+
|       Student App        |       |      Management App       |
|      React + TS          |       |        React + TS         |
|                          |       |                           |
| Login / Registration     |       | Dashboard / Orders        |
| Menu / Cart              |       | Order Status              |
| Pickup Slots             |       | Food Availability         |
| Payment                  |       | AI Recommendation History |
| AI Recommendations       |       |                           |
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
                  | Menu / Orders         |
                  | Pickup Slots          |
                  | Payments              |
                  | AI / Conversations    |
                  +----+-------------+----+
                       |             |
              +--------v----+  +-----v-----------+
              | PostgreSQL  |  | MongoDB Atlas   |
              | Menu        |  | Student users   |
              | Orders      |  | Conversations   |
              | Order items |  | Recommendations |
              | Payments    |  +-----------------+
              | Pickup slots|
              +-------------+

                  Backend Integrations
                  +-------------------+
                  | Razorpay Test Mode|
                  | Gemini API        |
                  +-------------------+