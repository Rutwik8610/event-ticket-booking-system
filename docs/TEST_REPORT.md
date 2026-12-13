# Test Report — Event Ticket Booking System

## 1. Project and Testing Overview

This document summarizes the automated integration testing, TypeScript type-checking, production build verification, and manual UI testing checklist for the **Event Ticket Booking System** (`event-ticket-booking-system`).

- **Backend:** Express 5 + TypeScript REST API backed by PostgreSQL and Prisma ORM (`7.10.1`). Integration tests run end-to-end against a live PostgreSQL database (`event_booking`) using Jest and Supertest.
- **Frontend:** React 19 + TypeScript + Vite 8 + Tailwind CSS 4 Single Page Application verified via TypeScript compilation (`tsc --noEmit`) and Vite production bundling (`vite build`), alongside a manual functional testing checklist.

---

## 2. Testing Environment and Technologies

| Component | Tool / Version | Purpose |
| :--- | :--- | :--- |
| **Runtime** | Node.js `v24.13.0`, npm `11.6.2` | Script & test execution |
| **Backend Test Runner** | Jest `30.5.2`, `ts-jest` `29.4.15` | TypeScript integration test execution (`--runInBand`, `--experimental-vm-modules`) |
| **HTTP Assertions** | Supertest `7.3.2` | In-process HTTP requests against Express `app` |
| **Database** | PostgreSQL (`event_booking`), Prisma `7.10.1` | Real transactional persistence, `CHECK` constraints, and foreign-key enforcement |
| **Type Checking & Build** | TypeScript `6.0.3`, Vite `8.0.10` | Static type verification and production bundle generation |

> **Configuration Note:** `backend/package.json` runs Jest with `node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand` to support Prisma 7's internal dynamic module loading, and `backend/jest.config.cjs` maps `.js` relative TypeScript imports for `ts-jest`.

---

## 3. Backend Test Suites

All automated backend tests reside in `backend/tests/` and clean up only their own prefixed test records (`tdd-auth-*`, `tdd-events-*`, `tdd-bookings-*`, `TDD-EVT-*`, `TDD-BKG-*`) in `beforeAll` and `afterAll` hooks.

| Suite File | Focus Area | Test Count |
| :--- | :--- | :---: |
| `backend/tests/auth.test.ts` | Health check, user registration, login, role protection, and JWT middleware | 13 |
| `backend/tests/loginRateLimit.test.ts` | IP-based login rate limiting, `skipSuccessfulRequests`, `429` response, and standard headers | 4 |
| `backend/tests/events.test.ts` | Event CRUD, search/filtering, admin authorization, seat updates, and deletion restrictions | 19 |
| `backend/tests/bookings.test.ts` | Ticket booking, concurrent overbooking prevention, ownership, and cancellation | 12 |
| **Total** | | **48** |

---

## 4. Detailed Test Cases Covered

### 4.1 Authentication & JWT Middleware (`backend/tests/auth.test.ts`)
- **`GET /api/health`**
  - Confirms health endpoint returns `200` with `{ status: "ok", database: "connected" }`.
- **`POST /api/auth/register`**
  - Registers a new user with `USER` role (`201`) and ensures `passwordHash` and `password` are never returned.
  - Ignores any `role: "ADMIN"` supplied in the request body and enforces `USER` role (`201`).
  - Rejects duplicate email registration (`409`).
  - Rejects missing required fields (`400`).
  - Rejects invalid email format and short passwords (`400`).
- **`POST /api/auth/login`**
  - Authenticates valid credentials (`200`), returning a 3-part JWT and safe user object without `passwordHash`.
  - Rejects incorrect password (`401`) with generic message `"Invalid email or password."`.
  - Rejects non-existent email (`401`) with the same generic message `"Invalid email or password."`.
  - Rejects missing login fields (`400`).
- **JWT `authenticate` Middleware**
  - Rejects requests without an `Authorization` header (`401`).
  - Rejects requests with an invalid/malformed JWT (`401`).
  - Allows requests with a valid Bearer JWT (`200`) and attaches `{ email, role }` to `req.user`.

### 4.2 Event APIs (`backend/tests/events.test.ts`)
- **`POST /api/events`**
  - Rejects unauthenticated requests (`401`) and non-admin `USER` requests (`403`).
  - Rejects past `dateTime` values (`400`) and invalid payloads (`400`).
  - Creates an upcoming event for `ADMIN` (`201`) and initializes `availableSeats = totalSeats`.
  - Rejects duplicate `eventCode` (`409`).
- **`GET /api/events` & `GET /api/events/:id`**
  - Lists upcoming events while excluding past events (`200`).
  - Filters events by `search` (name or venue), `category`, `startDate`/`endDate` range, and `minPrice`/`maxPrice` range (`200`).
  - Returns single event details by UUID (`200`) and `404` when the event does not exist.
- **`PUT /api/events/:id`**
  - Rejects non-admin users (`403`).
  - Updates event details (`200`) while keeping `availableSeats` consistent.
  - Rejects reducing `totalSeats` below already-booked seats (`400`).
- **`POST /api/events/:id/seats`**
  - Rejects non-admin users (`403`) and non-positive `additionalSeats` (`400`).
  - Increments `totalSeats` and `availableSeats` equally for `ADMIN` (`200`).
- **`DELETE /api/events/:id`**
  - Rejects non-admin users (`403`).
  - Restricts deletion (`409`) when bookings already exist for the event.
  - Deletes an event with no bookings (`200`) and confirms subsequent lookup returns `404`.

### 4.3 Booking APIs (`backend/tests/bookings.test.ts`)
- **`POST /api/bookings`**
  - Rejects unauthenticated requests (`401`).
  - Rejects invalid ticket quantities (`0` or non-integer `1.5`) (`400`).
  - Rejects booking for past or already-started events (`400`).
  - Rejects booking when requested tickets exceed `availableSeats` (`409`).
  - Creates a `CONFIRMED` booking (`201`), computes `totalPrice` from `unitPrice * tickets`, and decrements `availableSeats` in PostgreSQL.
  - **Overbooking Prevention (Concurrency):** Dispatches 5 simultaneous `Promise.all` booking requests for 2 tickets each on an event with 3 available seats; verifies exactly 1 request succeeds (`201`), 4 fail (`409`), and `availableSeats` ends at `1`.
- **`GET /api/bookings/my`**
  - Rejects unauthenticated requests (`401`).
  - Returns only the authenticated user's bookings (`200`) with nested `event` details, isolated from other users' bookings.
- **`PATCH /api/bookings/:id/cancel`**
  - Rejects cancellation by a different user (`403` ownership check).
  - Rejects cancellation after the event has started (`400`).
  - Cancels an eligible `CONFIRMED` booking (`200`), sets `status: "CANCELLED"` and `cancelledAt`, and restores `availableSeats`.
  - Rejects duplicate cancellation (`409`) and verifies `availableSeats` is not restored twice.

### 4.4 Login Rate Limiting (`backend/tests/loginRateLimit.test.ts`)
- **Normal Login & Headers:** Verifies successful login returns `200`, a JWT, and standard `ratelimit-limit` (`5`), `ratelimit-remaining`, and `ratelimit-reset` headers.
- **Successful Logins Excluded (`skipSuccessfulRequests: true`):** Verifies 7 consecutive valid logins all return `200` without triggering rate limiting.
- **5-Attempt Failure Limit & HTTP `429`:** Verifies 5 failed login attempts return `401` (`"Invalid email or password."`) and the 6th failed attempt returns `429` with `{ "message": "Too many failed login attempts. Please try again after 15 minutes." }`.
- **No Email Enumeration:** Verifies unknown emails receive the same generic `401` response for the first 5 attempts and `429` on the 6th attempt.

---

## 5. Frontend Verification

### Automated Build & TypeScript Validation
- **TypeScript Validation (`tsc --noEmit`):** Verified as part of `npm run build` in `frontend/`.
- **Production Build (`vite build`):** Verified output bundle generation in `frontend/dist/`.

### Manual Functional Testing Checklist
Live browser UI testing was not executed automatically in this environment (Chrome DevTools remote debugging `DevToolsActivePort` was not enabled). The following manual checks are **Pending** confirmation in a live browser (`http://localhost:5173`):

| # | Manual Test Scenario | Expected Behavior | Status |
| :---: | :--- | :--- | :---: |
| 1 | Home Page Load | Landing page renders hero, live PostgreSQL event snapshot, featured events, benefits, and footer | **Pending** |
| 2 | User Registration | Register modal validates inputs, creates `USER` account via `POST /api/auth/register`, and signs in | **Pending** |
| 3 | Unified Login (USER & ADMIN) | Login modal authenticates via `POST /api/auth/login`, saves JWT in `sessionStorage`, and routes `USER` to Events / `ADMIN` to Admin Dashboard | **Pending** |
| 4 | Profile Dropdown & Logout | Top-right avatar dropdown shows name, email, role, My Bookings, and Logout; Logout clears `sessionStorage` | **Pending** |
| 5 | Event Search & Filters | Search by name/venue and filter by category, date range, and price range update visible event cards | **Pending** |
| 6 | Ticket Booking & Persistence | Selecting quantity calculates total, `POST /api/bookings` decrements seats, and booking persists after refresh/re-login | **Pending** |
| 7 | Sold-Out / Started Events | Book Tickets button is disabled for sold-out and already-started events | **Pending** |
| 8 | Booking Cancellation | Cancelling an eligible booking via `PATCH /api/bookings/:id/cancel` updates status to `CANCELLED` and restores seats | **Pending** |
| 9 | Admin Dashboard CRUD & Seats | Admin can create, update, add seats to, and delete unused events; deletion blocked if bookings exist | **Pending** |
| 10 | Responsive Layouts | Navbar, modals, event grid, bookings, and admin table adapt cleanly across desktop, tablet, and mobile viewports | **Pending** |

---

## 6. Test Execution Commands (Windows PowerShell)

### Backend Integration Tests
```powershell
cd backend
npm test
```

### Backend TypeScript Build
```powershell
cd backend
npm run build
```

### Frontend TypeScript Validation & Production Build
```powershell
cd frontend
npm run build
```

---

## 7. Actual Test Results and Summary

### Previously Reported Baseline Results
- **Backend (`npm test`):** `3 passed, 3 total` test suites (`auth.test.ts`, `events.test.ts`, `bookings.test.ts`), `44 passed, 44 total` tests.
- **Frontend (`npm run build`):** Succeeded with exit code `0` across all prior integration and redesign milestones.

### Newly Executed Verification Results (Current Run)

| Check | Command | Exit Code | Observed Output Summary |
| :--- | :--- | :---: | :--- |
| **Backend Integration Tests** | `cd backend; npm test` | `0` | `Test Suites: 4 passed, 4 total` (`loginRateLimit.test.ts`, `events.test.ts`, `auth.test.ts`, `bookings.test.ts`), `Tests: 48 passed, 48 total`, `Time: 15.683 s` |
| **Backend TypeScript Build** | `cd backend; npm run build` | `0` | `tsc` completed with zero errors |
| **Frontend TypeScript + Vite Build** | `cd frontend; npm run build` | `0` | `tsc --noEmit && vite build` transformed `2230` modules and built `dist/` in `1.08s` (`index-B6hkP8NN.css` `45.49 kB`, `index-BCVKpVxl.js` `310.05 kB`) |
| **Manual Browser UI Verification** | — | — | **Pending** live browser walkthrough |

### Summary
All automated backend integration tests (`48/48` across 4 suites), backend TypeScript compilation, and frontend TypeScript + Vite production build checks pass with zero errors. Manual browser verification of the redesigned UI flows remains pending live execution.
