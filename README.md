# SwiftParcel — Courier Booking & Tracking System

**ITUE301: Advanced Web Development Frameworks · Set A**

SwiftParcel is a full-stack courier booking, tracking, and dispatch platform built with **React (Vite)**, **Express.js**, and **MongoDB Atlas (Mongoose)**, featuring JWT authentication, role-based access control, lazy-loaded route splitting, in-memory caching (`node-cache`), and event-driven asynchronous notifications (`EventEmitter`).

---

## Project Structure

```text
itue301-exam-24aiml049-A/
├── backend/
│   ├── config/          # MongoDB connection
│   ├── controllers/     # Auth, Hub, and Parcel route handlers
│   ├── events/          # Custom ParcelEventEmitter singleton
│   ├── listeners/       # Asynchronous SMS notification listener
│   ├── middleware/      # requestLogger, authGuard, authorize, validateParcel, 404 & errorHandler
│   ├── models/          # Customer, Hub, Parcel Mongoose schemas
│   ├── routes/          # /api/v1 Express routers
│   ├── seed/            # Hub seed script (20 Gujarat hubs, 1 paused)
│   ├── utils/           # node-cache instance
│   ├── .env.example
│   ├── package.json
│   └── server.js
└── frontend/
    ├── src/
    │   ├── api/         # Axios client using VITE_API_URL
    │   ├── components/  # NavBar, ParcelCard, ProtectedRoute
    │   ├── context/     # AuthContext
    │   └── pages/       # LoginPage, BookParcelPage, MyParcelsPage, AgentPanel (lazy)
    ├── .env.example
    ├── index.html
    ├── package.json
    └── vite.config.js
```

---

## MongoDB Atlas Setup

1. Create a project (`SwiftParcel`) and provision a free **M0** cluster in **MongoDB Atlas**.
2. Under **Database Access**, create a database user with **Read and write to any database** permissions.
3. Under **Network Access**, add your IP address (or `0.0.0.0/0` for development/testing).
4. Click **Connect → Drivers (Node.js)**, copy the `mongodb+srv://` URI, replace `<password>`, and set the database name to `swiftparcel`.
5. Copy `backend/.env.example` to `backend/.env` and set `MONGO_URI`, `JWT_SECRET`, and `PORT=5000`.
6. Seed initial hubs:
   ```bash
   cd backend
   npm run seed
   ```
7. To create an **Agent** account for testing `/agent` and hub/parcel status endpoints, register a user via the UI or `POST /api/v1/auth/register`, then open **Atlas → Browse Collections → `swiftparcel` → `Customer`** and change that user's `role` from `customer` to `agent`.

---

## Running the Application

### Backend (`/backend`)
```bash
cd backend
npm install
# Create .env from .env.example with MONGO_URI, JWT_SECRET, PORT
npm start          # or: node server.js
```
The API runs on `http://localhost:5000` (all endpoints under `/api/v1/`).

### Frontend (`/frontend`)
```bash
cd frontend
npm install
# Ensure .env exists with VITE_API_URL=http://localhost:5000
npm run dev        # starts Vite dev server (default http://localhost:5173)
npm run build      # produces production bundle in frontend/dist
```

---

## Richardson Maturity Model (Task 3)

This API reaches **Level 2** of the Richardson Maturity Model because it models distinct domain resources (`/api/v1/auth`, `/api/v1/hubs`, `/api/v1/parcels`) and uses proper HTTP verbs (`GET`, `POST`, `PATCH`) with semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not reach Level 3 because responses return structured JSON payloads without HATEOAS hypermedia control links.

---

## Lazy Loading Bundle Size Comparison (Task 2)

| Build Configuration | Main JS Bundle Size | AgentPanel Chunk |
| --- | --- | --- |
| Before lazy loading (`import AgentPanel`) | 247.01 kB (gzip: 81.72 kB) | Bundled inside main JS |
| After lazy loading (`React.lazy` + `Suspense`) | 241.79 kB (gzip: 80.85 kB) | `AgentPanel-CF8E5bGe.js` — 6.49 kB (gzip: 2.26 kB) |

---

## Hub Cache Response-Time Evidence (Task 5b)

Measured in Postman for `GET /api/v1/hubs` against MongoDB Atlas:

| Request # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| 1 | — | — |
| 2 | — | — |
| 3 | — | — |
| **Average** | **— ms** | **— ms** |

*Interpretation:* Cache hits are substantially faster than cache misses because `node-cache` serves the serialized hub list directly from server RAM instead of incurring a network round-trip and query execution on MongoDB Atlas.

---

## Multi-Instance Scaling Analysis (Task 5d)

Running 3 backend instances behind a load balancer breaks both `node-cache` and an in-process `EventEmitter` because each instance keeps isolated RAM—invalidating `'hubs:all'` on one instance leaves stale hub data cached on the other two, and an emitted `'parcel-booked'` event is only heard inside the process that handled the HTTP request (and is lost if that instance restarts). To preserve **stateless service design** where any instance can serve any request without local state, replace `node-cache` with a shared **Redis** cache so reads and invalidations are globally consistent across all 3 instances. Likewise, replace the in-process `EventEmitter` with an external **message broker / job queue** (such as **BullMQ on Redis** or **RabbitMQ**) so background SMS notifications are durably queued and processed independently of the API instance lifecycle.
