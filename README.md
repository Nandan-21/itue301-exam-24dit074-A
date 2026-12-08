# SwiftParcel Courier Booking & Tracking System

A full-stack courier booking, hub management, and parcel tracking platform built with React (Vite), Node.js, Express.js, and MongoDB (Mongoose). Designed to solve phone-based manual parcel booking, agent status overwrite conflicts, and peak-hour hub query bottlenecks through role-based access control, in-memory caching, and non-blocking event-driven notifications.

---

## Student & Examination Information

| Field | Details |
| :--- | :--- |
| **Course** | ITUE301 – Advanced Web Development Frameworks |
| **University** | CHARUSAT (Charotar University of Science and Technology) |
| **Institute** | DEPSTAR (Devang Patel Institute of Advance Technology and Research) |
| **Roll Number** | 24DIT074 |
| **Examination Set** | Set A |
| **Project Name** | SwiftParcel Courier Booking & Tracking System |
| **Repository** | `itue301-exam-24dit074-A` ([GitHub Link]( https://github.com/Nandan-21/itue301-exam-24dit074-A.git)) |

---

## Technology Stack

- **Frontend:** React 18, Vite 6, React Router v7, JavaScript (ES Modules), CSS, Fetch API, React Context API (`useState`, `useEffect`), `React.lazy` & `Suspense`
- **Backend:** Node.js, Express.js (REST API), `jsonwebtoken` (JWT), `bcrypt`, `node-cache`, Node.js `EventEmitter`, `cors`, `dotenv`
- **Database:** MongoDB with Mongoose ODM

---

## Features

- **Role-Based Authentication:** Customer registration (`bcrypt` password hashing, server-enforced `customer` role), JWT login (1-hour expiry), `authGuard` token verification, and `authorize(...roles)` route protection.
- **Courier Booking & Charge Engine:** Live client-side estimated charge preview during render and authoritative server-side charge computation (`₹50 + ₹20 × weightKg`, `× 1.5` for `express`, rounded to nearest rupee) with unique `SP...` tracking ID generation.
- **Parcel Lifecycle & Cancellation Rules:** Owner-only cancellation strictly when status is `booked`; agent-only sequential status progression (`booked → in-transit → out-for-delivery → delivered`).
- **In-Memory Hub Caching:** `node-cache` (60-second TTL, key `hubs:all`) with `X-Cache: MISS` / `HIT` headers and automatic cache invalidation on `PATCH /api/v1/hubs/:id`.
- **Event-Driven Background Notifications:** Non-blocking `EventEmitter` (`parcel-booked`) triggers a simulated 2-second SMS dispatch in a separate listener without delaying the `201 Created` HTTP response.
- **Code-Split Agent Panel:** `AgentPanel` is lazy-loaded via `React.lazy` + `Suspense`, splitting it into an on-demand chunk.

---

## Folder Structure

```text
itue301-exam-24dit074-A/
├── .env.example
├── .gitignore
├── README.md
├── backend/
│   ├── config/
│   │   ├── cache.js
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── hubController.js
│   │   └── parcelController.js
│   ├── events/
│   │   └── parcelEvents.js
│   ├── listeners/
│   │   └── notificationListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── notFoundHandler.js
│   │   ├── requestLogger.js
│   │   └── validateParcel.js
│   ├── models/
│   │   ├── Customer.js
│   │   ├── Hub.js
│   │   └── Parcel.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── hubRoutes.js
│   │   └── parcelRoutes.js
│   ├── utils/
│   │   ├── chargeCalculator.js
│   │   ├── seed.js
│   │   └── trackingId.js
│   ├── package.json
│   └── server.js
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        ├── components/
        │   ├── NavBar.jsx
        │   ├── ParcelCard.jsx
        │   └── ProtectedRoute.jsx
        ├── context/
        │   └── AuthContext.jsx
        ├── pages/
        │   ├── AgentPanel.jsx
        │   ├── BookParcelPage.jsx
        │   ├── LoginPage.jsx
        │   └── MyParcelsPage.jsx
        └── services/
            └── api.js
```

---

## Prerequisites

- **Node.js:** v18+ (tested on Node v22.20.0)
- **npm:** v9+ (tested on npm 11.14.1)
- **MongoDB:** Community Server running locally on port `27017` (tested on MongoDB v8.2.3) or a MongoDB Atlas URI

---

## Installation Instructions

1. Clone the repository:
   ```bash
   git clone  https://github.com/Nandan-21/itue301-exam-24dit074-A.git
   cd itue301-exam-24dit074-A
   ```
2. Install backend dependencies:
   ```bash
   cd backend
   npm install
   ```
3. Install frontend dependencies:
   ```bash
   cd ../frontend
   npm install
   ```

---

## MongoDB Configuration & Setup

1. Ensure the MongoDB service (`mongod`) is running locally on `127.0.0.1:27017` (or configure a MongoDB Atlas connection string).
2. Verify connectivity using `mongosh`:
   ```bash
   mongosh --eval "db.runCommand({ ping: 1 })"
   ```
3. The application uses database `swiftparcel_db` (configured via `MONGO_URI`) with three collections: `customers`, `hubs`, and `parcels`.

---

## Environment Variables

Create `backend/.env` and `frontend/.env` using `.env.example` as reference (never commit real `.env` files).

| Variable | Location | Example Value | Description |
| :--- | :--- | :--- | :--- |
| `PORT` | `backend/.env` | `5000` | Port for the Express HTTP server |
| `MONGO_URI` | `backend/.env` | `mongodb://127.0.0.1:27017/swiftparcel_db` | MongoDB connection URI |
| `JWT_SECRET` | `backend/.env` | `your_strong_secret_key` | Secret key used to sign and verify JWTs |
| `VITE_API_URL` | `frontend/.env` | `http://localhost:5000/api/v1` | Base URL of the backend REST API |

---

## Seed Data Instructions

Run the idempotent seed script from `backend/` to insert 4 hubs (including 1 non-operational hub: `Surat South Hub` with `isOperational: false`) plus sample customer and agent accounts without creating duplicates on repeated runs:

```bash
cd backend
node utils/seed.js
```
Or:
```bash
npm run seed
```

**Seeded Test Accounts:**
- **Customer:** `customer@swiftparcel.in` / `Customer@123` (`role: 'customer'`)
- **Delivery Agent:** `agent@swiftparcel.in` / `Agent@123` (`role: 'agent'`)

*(Alternatively, an agent account can be promoted directly in MongoDB via `db.customers.updateOne({ email: "..." }, { $set: { role: "agent" } })`, since `POST /api/v1/auth/register` strictly ignores client-supplied roles.)*

---

## Running the Application

### Backend Run Instructions

```bash
cd backend
node server.js
```
Or:
```bash
cd backend
npm start
```
The API server listens on `http://localhost:5000`.

### Frontend Run Instructions

Development mode:
```bash
cd frontend
npm run dev
```
Production build & preview:
```bash
cd frontend
npm run build
npm run preview
```
Frontend runs on `http://localhost:5173` in dev mode (or `http://localhost:4173` in preview mode).

---

## API Endpoint Documentation

Base URL: `/api/v1`

| Method | Endpoint | Access | Description & Status Codes |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Public | Health check (`200`) |
| `POST` | `/api/v1/auth/register` | Public | Register a new customer (`bcrypt` hash, role forced to `customer`) (`201`, `400`, `409`) |
| `POST` | `/api/v1/auth/login` | Public | Authenticate email & password, return JWT (`{ id, role }`, 1h expiry) (`200`, `400`, `401`) |
| `GET` | `/api/v1/hubs` | Public | List all hubs with `node-cache` (`X-Cache: MISS \| HIT`) (`200`) |
| `PATCH` | `/api/v1/hubs/:id` | Agent (`authGuard`, `authorize('agent')`) | Toggle hub `isOperational` and invalidate `hubs:all` cache (`200`, `400`, `401`, `403`, `404`) |
| `POST` | `/api/v1/parcels` | Customer (`authGuard`, `authorize('customer')`, `validateParcel`) | Validate input, verify operational hub, calculate charge server-side, generate trackingId, emit `parcel-booked` (`201`, `400`, `401`, `403`) |
| `GET` | `/api/v1/parcels/my` | Customer (`authGuard`, `authorize('customer')`) | List authenticated customer's parcels sorted newest-first with `originHubId` populated (`name city`) (`200`, `401`, `403`) |
| `PATCH` | `/api/v1/parcels/:id/cancel` | Owner (`authGuard`) | Cancel parcel only if requester is owner and status is `booked` (`200`, `400`, `401`, `403`, `404`) |
| `PATCH` | `/api/v1/parcels/:id/status` | Agent (`authGuard`, `authorize('agent')`) | Advance status sequentially: `booked → in-transit → out-for-delivery → delivered` (`200`, `400`, `401`, `403`, `404`) |

---

## Authentication & Authorization

- **Password Security:** Passwords are hashed using `bcrypt` (10 salt rounds) before persistence, and `password` has `select: false` in the Mongoose schema so hashes are never returned in API responses.
- **JWT Structure:** `POST /api/v1/auth/login` issues a token containing `{ id, role }` signed with `JWT_SECRET` and `expiresIn: '1h'`.
- **Middleware Pipeline Order:** `requestLogger → cors → express.json() → routers → notFoundHandler (404) → errorHandler`.
- **Route Guards:** `authGuard` validates the `Authorization: Bearer <token>` header (returning `401` on missing/invalid/expired tokens) and attaches `req.user = { id, role }`. `authorize(...roles)` enforces role permissions (returning `403` otherwise).

---

## Database Schemas

All three schemas use `{ timestamps: true }`:

1. **Customer:** `name` (required), `email` (required, unique, lowercase, email regex), `password` (required, minlength 6, `select: false`), `phone` (String), `role` (`enum: ['customer', 'agent', 'admin']`, default `'customer'`).
2. **Hub:** `name` (required), `city` (required), `pincode` (required, regex `/^\d{6}$/`), `isOperational` (Boolean, default `true`).
3. **Parcel:** `trackingId` (required, unique), `customerId` (`ObjectId` ref `Customer`, required), `originHubId` (`ObjectId` ref `Hub`, required), `destinationCity` (required), `weightKg` (required, min `0.1`, max `30`), `serviceType` (`enum: ['standard', 'express']`, default `'standard'`), `charge` (required, min `0`), `status` (`enum: ['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled']`, default `'booked'`).
   - **Compound Index:** `{ customerId: 1, createdAt: -1 }` on `Parcel`.

---

## Richardson Maturity Model

**Level Reached:** **Level 2 (HTTP Verbs & Status Codes over Resource URIs)**

SwiftParcel models core domain entities as distinct REST resource URIs (`/api/v1/hubs`, `/api/v1/parcels`, `/api/v1/auth`) and uses proper HTTP methods (`GET`, `POST`, `PATCH`) paired with accurate status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`). It does not embed HATEOAS hypermedia control links inside JSON responses, placing it at Level 2 rather than Level 3.

---

## Task 2 – Lazy-Loading Bundle Comparison

Measured directly from `npm run build` (`vite build`) in `frontend/`:

| Build Configuration | Main JS Bundle | Main JS (Gzip) | Separate `AgentPanel` Chunk |
| :--- | :--- | :--- | :--- |
| **Before `React.lazy`** (`dist/assets/index-BYdAC8Fg.js`) | `200.85 kB` | `65.00 kB` | None (`0 kB` — bundled in main) |
| **After `React.lazy` + `Suspense`** (`dist/assets/index-bNll8AFy.js`) | `199.03 kB` | `64.91 kB` | `3.26 kB` (`1.27 kB` gzip) (`AgentPanel-Ct6N7Ja1.js`) |

In `frontend/dist/index.html`, only `index-bNll8AFy.js` is preloaded; `AgentPanel-Ct6N7Ja1.js` is dynamically imported only when an authenticated agent navigates to `/agent`.

---

## Task 5 – Cache Performance Measurements (`GET /api/v1/hubs`)

Measured against `GET http://127.0.0.1:5000/api/v1/hubs` (`node-cache`, TTL = `60s`, key = `hubs:all`):

| Request # | `X-Cache: MISS` Response Time (ms) | `X-Cache: HIT` Response Time (ms) |
| :--- | :--- | :--- |
| **Attempt 1** | `7.99 ms` | `0.93 ms` |
| **Attempt 2** | `2.45 ms` | `0.83 ms` |
| **Attempt 3** | `2.33 ms` | `0.50 ms` |
| **Average** | **`4.26 ms`** | **`0.75 ms`** |

*(Note: Server-side `requestLogger` execution times were `7.46 ms`, `1.95 ms`, `1.73 ms` for `MISS` vs `0.44 ms`, `0.41 ms`, `0.28 ms` for `HIT`; you can also re-run 3 MISS and 3 HIT requests directly in Postman for your examination screenshots.)*

**Interpretation:** Cache `HIT` responses serve pre-serialized hub data directly from Node.js process RAM, eliminating MongoDB socket round-trips and Mongoose query overhead and reducing average response time by ~82%.

---

## Task 5 – Event-Driven Background Processing

- `backend/events/parcelEvents.js` defines `ParcelEventEmitter extends EventEmitter` and exports a single shared instance.
- `backend/listeners/notificationListener.js` is required once at startup in `backend/server.js` and listens for `'parcel-booked'` with `{ trackingId, destinationCity, customerEmail }`, simulating a 2-second SMS dispatch inside a `try/catch` block.
- Because `parcelEvents.emit('parcel-booked', ...)` triggers an asynchronous `setTimeout(..., 2000)` without blocking the controller, `POST /api/v1/parcels` immediately returns `201 Created`.

**Genuine Console Output Evidence:**
```text
[NOTIFY] start [2026-12-08T08:18:02.327Z] Sending SMS notification for trackingId=SP17967178823184590, destination=Mumbai, customer=test_1796717881821@swiftparcel.in
[POST] [/api/v1/parcels] [201] [10.58 ms]
[NOTIFY] done  [2026-12-08T08:18:04.329Z] SMS notification sent for trackingId=SP17967178823184590 -> test_1796717881821@swiftparcel.in
```

---

## Task 5 – Scaling Analysis (3 Backend Instances Behind a Load Balancer)

When running three backend instances behind a load balancer, an in-memory `node-cache` becomes inconsistent across instances: when an agent updates a hub on Instance A, only Instance A deletes `hubs:all`, leaving Instances B and C serving stale hub data until their 60-second TTL expires. Similarly, an in-process `EventEmitter` only notifies listeners within the single Node process that emitted the event, offering no cross-instance fan-out, persistence, or retry if that instance restarts mid-notification. To maintain a truly stateless backend where any instance can handle any request identically, replace `node-cache` with a shared external cache such as **Redis** and replace `EventEmitter` with a durable message broker or queue such as **RabbitMQ**, **BullMQ (Redis)**, or **Kafka**.

---

## Testing Instructions

1. Start MongoDB locally (`127.0.0.1:27017`) and seed initial data: `cd backend && node utils/seed.js`.
2. Start the backend (`cd backend && node server.js`) and frontend (`cd frontend && npm run dev`).
3. Verify endpoints in Postman/Thunder Client:
   - Register customer (`POST /api/v1/auth/register`), verify duplicate email returns `409` and invalid email returns `400`.
   - Login as customer and agent (`POST /api/v1/auth/login`).
   - Test `GET /api/v1/hubs` for `X-Cache: MISS` followed by `X-Cache: HIT`, then `PATCH /api/v1/hubs/:id` (as agent) and confirm next `GET` is `MISS`.
   - Test `POST /api/v1/parcels` (confirm `201`, server-computed charge, and console `[POST]` before `[NOTIFY] done`).
   - Test `PATCH /api/v1/parcels/:id/cancel` (owner `200`, non-owner `403`, non-booked `400`) and `PATCH /api/v1/parcels/:id/status` (sequential `200`, skipped/backward `400`).
4. Verify frontend routes (`/`, `/book`, `/my-parcels`, `/agent`), `ParcelCard` badges/filter/cancellation, and DevTools Network tab (Slow 3G) on `/agent`.
