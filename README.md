# MediSlot

Patients book and track clinic appointments, doctors advance visit status, with cached reads and async reminders.

## Stack
- **Frontend**: Vite + React (`react-router-dom`)
- **Backend**: Node.js + Express (`node-cache`, `bcryptjs`, `jsonwebtoken`, `cors`, `dotenv`)
- **Database**: MongoDB + Mongoose

## Setup & Run Instructions

### 1. MongoDB Setup
- Run a local `mongod` instance on `127.0.0.1:27017` (or use a MongoDB Atlas free-tier URI).
- Seed initial doctors and demo accounts:
  ```bash
  cd backend
  npm install
  cp .env.example .env   # set MONGO_URI, JWT_SECRET, PORT, CORS_ORIGINS
  npm run seed
  ```
  Demo credentials seeded (password `Password123`):
  - Patient: `patient@medislot.test`
  - Doctor: `doctor@medislot.test`

### 2. Backend
Start the API server using either `node server.js` or `npm start`:
```bash
cd backend
npm start
# or: node server.js
```
Health check: `GET http://localhost:5000/health`

### 3. Frontend
```bash
cd frontend
npm install
cp .env.example .env   # set VITE_API_URL=http://localhost:5000 and VITE_USE_MOCKS=false
npm run dev
```
Production build: `npm run build`

---

## Evidence & Architecture Notes

### Task 2 — Code Splitting (`DoctorPanel`)
`DoctorPanel` is lazy-loaded via `React.lazy(() => import('../modules/doctor-panel/DoctorPanel'))` with `<Suspense fallback={<p role="status">Loading doctor tools…</p>}>`.

| Bundle | File | Size | Gzip |
|---|---|---|---|
| Main entry bundle (with lazy `DoctorPanel`) | `dist/assets/index-CphdQ1GX.js` | 176.00 kB | 57.73 kB |
| Lazy-loaded `DoctorPanel` chunk | `dist/assets/DoctorPanel-BXBRxybx.js` | 0.23 kB | 0.20 kB |

### Task 3 — Richardson Maturity Model & Error Mapping
- **RMM Level 2**: MediSlot exposes distinct resource URIs (`/api/v1/doctors`, `/api/v1/appointments`, `/api/v1/appointments/my`) and uses standard HTTP verbs (`GET`, `POST`, `PATCH`) with semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without HATEOAS hypermedia links (Level 3).
- **Mapped DB Error Example** (`11000` duplicate key):
  `POST /api/v1/auth/register` with an existing email returns `409`:
  `{"success":false,"message":"Duplicate value: resource already exists"}`

### Task 5 — Caching, Async Reminders & Scaling Analysis

#### `GET /api/v1/doctors` (`X-Cache: MISS` vs `HIT`)
| Run | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
|---|---|---|
| 1 | 4.41 (server: 3ms) | 1.08 (server: 1ms) |
| 2 | 3.18 (server: 2ms) | 0.91 (server: 1ms) |
| 3 | 2.56 (server: 2ms) | 2.95 (server: 1ms) |
| **Average** | **3.38 ms** | **1.65 ms** |

Serving the doctor catalogue from `node-cache` cuts average client-observed latency roughly in half (and server handler time to 1 ms) by avoiding MongoDB queries on cache hits.

#### Async Reminder Non-Blocking Log
`POST /api/v1/appointments` emits `appointment-booked` and returns `201` in 20 ms while the listener finishes 2 seconds later:
```text
[REMINDER] start MS17967198235362672 2026-12-08T08:50:23.539Z
[POST] [/api/v1/appointments] [201] [20ms]
...
[REMINDER] done MS17967198235362672 2026-12-08T08:50:25.555Z
```

#### Scaling Analysis (3 Horizontal Instances)
With 3 backend instances behind a load balancer, in-process `node-cache` becomes per-process and serves stale/inconsistent doctor availability after a `PATCH`, so it should move to a shared Redis cache. Similarly, an in-process `EventEmitter` risks lost reminders on crash or duplicate work across workers, so async reminders should move to a durable message queue (e.g., BullMQ or RabbitMQ). Finally, the check-then-insert slot clash check can race under concurrent requests, so it should be enforced with a unique partial index on `{ doctorId, date, timeSlot }` for non-cancelled statuses (or an atomic transaction), keeping all API handlers stateless.
