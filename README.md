# Event Ticket Booking System

A full-stack Event Ticket Booking System built with **React**, **TypeScript**, **Node.js**, **Express**, **Prisma ORM**, and **PostgreSQL**. The system provides upcoming event discovery with search and filtering, atomic ticket booking with concurrency-safe seat management, booking history and cancellation, and a role-protected Admin Dashboard.

---

## 1. Project Overview

### Purpose & Problem Solved
Event ticketing platforms must prevent **overbooking** when multiple users attempt to reserve limited seats at the same time, while keeping seat counts, pricing calculations, and cancellations consistent. This application solves these challenges by combining:
- **PostgreSQL `CHECK` constraints** and restrictive foreign-key relationships (`ON DELETE RESTRICT`).
- **Atomic Prisma transactions** (`$transaction` + conditional `updateMany`) that guarantee seat counts never become negative under concurrent booking requests and seats are restored at most once on cancellation.
- **Role-based access control (RBAC)** separating standard `USER` booking workflows from `ADMIN` event and seat-capacity management.

### Architecture & Workflow
- **Frontend (`frontend/`):** A single-page React + TypeScript + Tailwind CSS application served by Vite. It communicates with the backend through a centralized `fetch` client (`src/services/apiClient.ts`) and stores the session JWT and safe user profile in `sessionStorage`.
- **Backend (`backend/`):** A modular Express + TypeScript REST API structured into routes, controllers, validators (Zod), services, and middleware (`authenticate`, `requireRole`, `errorHandler`), connected to PostgreSQL via Prisma 7 (`@prisma/adapter-pg`).
- **Database (PostgreSQL):** Stores `User`, `Event`, and `Booking` records with UUID primary keys, indexed query columns, and database-level integrity constraints.

---

## 2. Features

- **User Registration & Login:** Account creation (`USER` role enforced) and unified login for both `USER` and `ADMIN` accounts.
- **JWT Authentication & Login Rate Limiting:** Stateless Bearer token authentication with `bcrypt` password hashing, `sessionStorage` session persistence, and IP-based rate limiting on `POST /api/auth/login` (max 5 failed attempts per 15-minute window, skipping successful logins).
- **Role-Based Authorization (`USER` and `ADMIN`):** Backend middleware (`authenticate` and `requireRole`) protects admin-only endpoints; frontend routing directs `ADMIN` users to the Admin Dashboard and `USER` users to Upcoming Events.
- **Event Management (Admin):** Create, update, and delete events (restricted if bookings exist), plus increment seat capacity (`POST /api/events/:id/seats`).
- **Event Searching & Filtering:** Search upcoming events by name or venue, and filter by category, date range, and price range.
- **Ticket Booking:** Select ticket quantities, calculate total price (`unitPrice * tickets`), and reserve seats with atomic database updates.
- **Booking History & Cancellation:** View personal booking history (`GET /api/bookings/my`) and cancel eligible upcoming `CONFIRMED` bookings (`PATCH /api/bookings/:id/cancel`), automatically restoring available seats.
- **Seat Availability & Safeguards:** Disables booking on sold-out and already-started events on both the UI and backend.
- **Admin Dashboard:** Real-time summary metrics (total events, seat capacity, available seats, confirmed bookings) and inline event/seat management.

---

## 3. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript 6, Vite 8, Tailwind CSS 4 (`@tailwindcss/vite`), Lucide React |
| **Backend** | Node.js, Express 5, TypeScript 6, `tsx`, `cors`, `dotenv`, `express-rate-limit` |
| **Database** | PostgreSQL |
| **ORM** | Prisma 7 (`prisma@7.10.1`, `@prisma/client@7.10.1`, `@prisma/adapter-pg`, `pg`) |
| **Authentication** | JSON Web Tokens (`jsonwebtoken`) and `bcrypt` |
| **Validation** | Zod 4 |
| **Testing** | Jest 30, `ts-jest`, Supertest 7 |

---

## 4. Project Structure

```text
event-ticket-booking-system/
├── README.md
├── backend/
│   ├── .env                          # Local backend environment variables (gitignored)
│   ├── .gitignore
│   ├── jest.config.cjs               # Jest + ts-jest configuration
│   ├── package.json
│   ├── prisma7.config.ts             # Prisma 7 CLI configuration
│   ├── tsconfig.json
│   ├── prisma/
│   │   ├── schema.prisma             # User, Event, Booking models & enums
│   │   ├── seed.ts                   # Idempotent sample events seed script
│   │   ├── seedAdmin.ts              # Secure, env-driven admin seed script
│   │   └── migrations/
│   │       ├── migration_lock.toml
│   │       └── 20261212174114_init/
│   │           └── migration.sql     # Initial tables, indexes, FKs, and CHECK constraints
│   ├── src/
│   │   ├── app.ts                    # Express app, CORS, JSON middleware, routes, error handler
│   │   ├── server.ts                 # HTTP server & graceful Prisma disconnect
│   │   ├── config/
│   │   │   ├── env.ts                # Environment variable loader
│   │   │   └── prisma.ts             # PrismaClient singleton with PrismaPg adapter
│   │   ├── controllers/              # Request/response handlers (auth, event, booking, health)
│   │   ├── middleware/
│   │   │   ├── auth.middleware.ts    # JWT verification (authenticate) & role guard (requireRole)
│   │   │   ├── errorHandler.ts       # AppError, 404 handler, centralized error handler
│   │   │   └── rateLimiter.middleware.ts # IP-based login rate limiter (5 failed attempts / 15 min)
│   │   ├── routes/                   # Express routers (/api/health, /api/auth, /api/events, /api/bookings)
│   │   ├── services/                 # Business logic & Prisma transactions
│   │   ├── utils/
│   │   │   └── validation.ts         # Shared Zod validation helper
│   │   └── validators/               # Zod request schemas
│   └── tests/
│       ├── auth.test.ts              # Registration, login, and JWT middleware tests
│       ├── bookings.test.ts          # Booking, concurrency, ownership, and cancellation tests
│       ├── events.test.ts            # Event CRUD, filtering, authorization, and seat tests
│       └── loginRateLimit.test.ts    # Login rate-limiting and HTTP 429 tests
└── frontend/
    ├── .env                          # Local frontend environment variables (gitignored)
    ├── .env.example                  # Frontend environment variable template
    ├── .gitignore
    ├── index.html
    ├── package.json
    ├── tsconfig.json
    ├── vite.config.ts
    └── src/
        ├── App.tsx                   # Main application state, routing, and API orchestration
        ├── main.tsx
        ├── index.css
        ├── types.ts                  # Shared TypeScript domain interfaces
        ├── vite-env.d.ts
        ├── components/
        │   ├── AdminDashboard.tsx    # Admin event CRUD and seat capacity management
        │   ├── BookingModal.tsx      # Ticket quantity selection and booking confirmation
        │   ├── EventCard.tsx         # Event display card with availability status
        │   ├── LoginForm.tsx         # Unified USER/ADMIN login modal
        │   ├── MyBookings.tsx        # User booking history and cancellation UI
        │   ├── Navbar.tsx            # Responsive navigation bar and auth controls
        │   ├── RegisterForm.tsx      # User registration modal
        │   └── SearchFilter.tsx      # Search, category, date range, and price range filters
        ├── data/
        │   └── mockData.ts           # Event categories and SVG cover image generator
        ├── services/
        │   ├── apiClient.ts          # Centralized fetch wrapper & sessionStorage JWT management
        │   ├── authService.ts        # Register, login, logout, and session user helpers
        │   ├── bookingService.ts     # Booking creation, history, and cancellation API calls
        │   └── eventService.ts       # Event listing, CRUD, and seat addition API calls
        └── utils/
            └── formatters.ts         # Currency, date formatting, and event-start helpers
```

---

## 5. Prerequisites

Ensure the following tools are installed on your machine:
- **Node.js:** `v24.13.0` (or Node.js `v20+` LTS)
- **npm:** `v11.6.2` (or `v10+`)
- **PostgreSQL:** `14+` running locally (default port `5432`)
- **Git**

---

## 6. Installation and Setup (Windows PowerShell)

### 1. Clone the Repository
```powershell
git clone https://github.com/Rutwik8610/event-ticket-booking-system.git
cd event-ticket-booking-system
```

### 2. Install Backend Dependencies
```powershell
cd backend
npm install
cd ..
```

### 3. Install Frontend Dependencies
```powershell
cd frontend
npm install
cd ..
```

### 4. Configure PostgreSQL & Create the Database
Start your PostgreSQL service and create a database named `event_booking` (using `psql` or pgAdmin):
```powershell
psql -U postgres -c "CREATE DATABASE event_booking;"
```

### 5. Configure Environment Variables

Create `backend\.env` with your PostgreSQL credentials and a strong random JWT secret:
```env
DATABASE_URL="postgresql://<DB_USER>:<DB_PASSWORD>@localhost:5432/event_booking?schema=public"
JWT_SECRET="<REPLACE_WITH_A_LONG_RANDOM_SECRET>"
PORT=5000
```
*(Optional: set `CORS_ORIGIN="http://localhost:5173"` in `backend\.env` to restrict CORS in production.)*

Create `frontend\.env` from `frontend\.env.example`:
```powershell
Copy-Item frontend\.env.example frontend\.env
```
Contents of `frontend\.env`:
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

### 6. Run Prisma Migrations & Generate Prisma Client
```powershell
cd backend
npx prisma migrate deploy
npx prisma generate
```

### 7. Seed Sample Upcoming Events
```powershell
npm run seed
```
This idempotently inserts 5 upcoming events across `Music`, `Technology`, `Sports`, `Comedy`, and `Workshop` categories.

### 8. Create an Admin Account
The admin seed script reads credentials from environment variables (never hardcoded) and refuses to promote an existing `USER` account:
```powershell
$env:ADMIN_EMAIL="admin@example.com"
$env:ADMIN_PASSWORD="YourStrongAdminPassword123!"
$env:ADMIN_NAME="System Admin"
npm run seed:admin
cd ..
```

---

## 7. Running the Application

Start the backend and frontend in **two separate PowerShell terminals** from the project root.

**Terminal 1 — Backend API (`http://localhost:5000`):**
```powershell
cd backend
npm run dev
```
Verify the backend health check in a browser or PowerShell:
```powershell
Invoke-RestMethod -Uri "http://localhost:5000/api/health" -Method Get
```
Expected response:
```json
{
  "status": "ok",
  "database": "connected",
  "timestamp": "..."
}
```

**Terminal 2 — Frontend App (`http://localhost:5173`):**
```powershell
cd frontend
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 8. User Roles

| Role | Capabilities |
| :--- | :--- |
| **`USER`** | Register an account, log in, search/filter upcoming events, book tickets for upcoming events with available seats, view personal booking history (`My Bookings`), and cancel eligible upcoming `CONFIRMED` bookings. |
| **`ADMIN`** | All authentication capabilities plus full event management via the **Admin Dashboard**: create events, update event details, add seat capacity, and delete events that have no existing bookings. |

- **Unified Login:** Both `USER` and `ADMIN` accounts sign in through the same login modal (`POST /api/auth/login`). The backend returns the user's `role` and a signed JWT; the frontend directs `ADMIN` users to the **Admin Dashboard** and `USER` users to **Upcoming Events**.
- **Privilege Protection:** `POST /api/auth/register` always assigns `Role.USER` regardless of request payload, and backend middleware (`authenticate` + `requireRole(Role.ADMIN)`) enforces authorization on all protected endpoints.

---

## 9. API Documentation

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Auth Required | Required Role | Description |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | No | Public | Verifies API and PostgreSQL database connectivity (`SELECT 1`). |
| `POST` | `/api/auth/register` | No | Public | Registers a new user (`USER` role enforced), hashes password with `bcrypt`, returns safe user object. |
| `POST` | `/api/auth/login` | No (Rate-limited: 5 failed attempts / 15 min per IP) | Public | Authenticates email & password, returns signed JWT and safe user details. |
| `GET` | `/api/events` | No | Public | Lists upcoming events; supports `search`, `category`, `startDate`, `endDate`, `minPrice`, and `maxPrice` query params. |
| `GET` | `/api/events/:id` | No | Public | Returns details for a single event by UUID (`404` if not found). |
| `POST` | `/api/events` | Yes (Bearer JWT) | `ADMIN` | Creates a new upcoming event with unique `eventCode` and `availableSeats = totalSeats`. |
| `PUT` | `/api/events/:id` | Yes (Bearer JWT) | `ADMIN` | Updates event details transactionally while keeping `availableSeats` consistent with booked seats. |
| `DELETE` | `/api/events/:id` | Yes (Bearer JWT) | `ADMIN` | Deletes an event; returns `409 Conflict` if bookings already exist. |
| `POST` | `/api/events/:id/seats` | Yes (Bearer JWT) | `ADMIN` | Atomically increments `totalSeats` and `availableSeats` by a positive integer `additionalSeats`. |
| `POST` | `/api/bookings` | Yes (Bearer JWT) | Any authenticated | Books `tickets` for an upcoming event using an atomic transaction to prevent overbooking. |
| `GET` | `/api/bookings/my` | Yes (Bearer JWT) | Any authenticated | Returns bookings belonging to the authenticated user, including event details. |
| `PATCH` | `/api/bookings/:id/cancel` | Yes (Bearer JWT) | Booking owner | Cancels a `CONFIRMED` booking before the event starts and restores `availableSeats` atomically. |

---

## 10. Testing

### Backend Integration Tests (Jest + Supertest)
```powershell
cd backend
npm test
```
Covers **4 test suites (48 tests)**:
- `tests/auth.test.ts` (13 tests): `/api/health`, registration success without `passwordHash`, `ADMIN` escalation prevention, duplicate email (`409`), Zod validation (`400`), login JWT issuance, generic `401` invalid credential errors, and `authenticate` middleware checks.
- `tests/loginRateLimit.test.ts` (4 tests): standard `RateLimit-*` headers, `skipSuccessfulRequests` behavior, 5-failure allowance with HTTP `429` on the 6th failure, and no email enumeration.
- `tests/events.test.ts` (19 tests): `ADMIN` authorization (`401`/`403`), past date rejection (`400`), unique `eventCode` (`409`), upcoming-only listing, search/category/date/price filtering, seat consistency on updates, seat additions, and deletion restriction (`409`) when bookings exist.
- `tests/bookings.test.ts` (12 tests): Authentication (`401`), invalid ticket quantities (`400`), past event rejection (`400`), insufficient seats (`409`), `CONFIRMED` booking creation and `totalPrice` calculation, **5-way concurrent booking race test** verifying overbooking prevention, `GET /api/bookings/my` user isolation, cancellation ownership (`403`), started-event cancellation rejection (`400`), seat restoration, and duplicate cancellation rejection (`409`).

### Backend TypeScript Build
```powershell
cd backend
npm run build
```

### Frontend TypeScript Check & Production Build
```powershell
cd frontend
npm run build
```

---

## 11. Screenshots

> Add screenshots of the running application below before final submission.

- **Login Page / Modal:** `![Login Modal](docs/screenshots/login.png)` *(placeholder)*
- **Registration Page / Modal:** `![Register Modal](docs/screenshots/register.png)` *(placeholder)*
- **Upcoming Events Dashboard:** `![Upcoming Events](docs/screenshots/upcoming-events.png)` *(placeholder)*
- **Event Booking Modal:** `![Booking Modal](docs/screenshots/event-booking.png)` *(placeholder)*
- **My Bookings & Cancellation:** `![My Bookings](docs/screenshots/my-bookings.png)` *(placeholder)*
- **Admin Dashboard:** `![Admin Dashboard](docs/screenshots/admin-dashboard.png)` *(placeholder)*

---

## 12. My AI Usage

AI coding assistants were used during this project to support engineering productivity:
- **Understanding Requirements:** Breaking down assessment specifications into modular backend/frontend tasks and database constraints.
- **Debugging:** Diagnosing Prisma 7 configuration (`prisma7.config.ts`, `@prisma/adapter-pg`), Jest `--experimental-vm-modules` compatibility, TypeScript compiler settings, and API integration issues.
- **Test Case Development:** Structuring Red-Green-Refactor TDD suites for authentication, event management, and concurrent booking race conditions.
- **Code Suggestions:** Drafting boilerplate for Zod schemas, Express controllers, React components, and the centralized `fetch` API client.
- **Documentation:** Structuring and formatting technical documentation in `README.md`.

All implementation, testing, validation, and final architectural decisions were reviewed and verified by the developer.

---

## 13. Future Enhancements

- Online payment gateway integration (e.g., Stripe) with webhook-verified booking confirmation.
- Email confirmations and QR code e-ticket generation for confirmed bookings.
- Server-side pagination and sorting on `GET /api/events` and `GET /api/bookings/my`.
- Refresh token rotation and expanded rate limiting across additional API endpoints.
- Docker / Docker Compose setup for one-command PostgreSQL, backend, and frontend orchestration.
- GitHub Actions CI pipeline running `npm test` and `npm run build` on every pull request.

---

## 14. Repository

- **GitHub:** [https://github.com/Rutwik8610/event-ticket-booking-system](https://github.com/Rutwik8610/event-ticket-booking-system)
