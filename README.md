# Quelo Backend

**Connect. Access. Belong.**

The NestJS + TypeScript + Prisma backend service for **Quelo** — powering **SmartQueue** digital queue management, **Lost & Found** item reporting and private ownership claims, **Live Bus Tracking**, **Institution Workspaces**, **File Uploads**, and **Platform Administration**.

- **Backend Repository**: [quelo-backend](https://github.com/Kaliza-e/quelo-backend)
- **Companion Repository**: [quelo-frontend](https://github.com/Kaliza-e/quelo-frontend)

---

## Table of Contents

1. [Backend Overview](#backend-overview)
2. [Technology Stack](#technology-stack)
3. [Architecture & Module Organization](#architecture--module-organization)
4. [Database & Prisma Schema](#database--prisma-schema)
5. [Authentication & Authorization](#authentication--authorization)
6. [REST API Reference](#rest-api-reference)
7. [WebSocket Gateways & Realtime Protocol](#websocket-gateways--realtime-protocol)
8. [Live Bus Tracking](#live-bus-tracking)
9. [Uploads & File Storage](#uploads--file-storage)
10. [Notifications & Audit Logging](#notifications--audit-logging)
11. [Environment Variables](#environment-variables)
12. [Installation & Local Development](#installation--local-development)
13. [Build & Testing](#build--testing)
14. [Production Deployment](#production-deployment)
15. [Error Handling & Troubleshooting](#error-handling--troubleshooting)
16. [Security Considerations](#security-considerations)
17. [Contributing](#contributing)

---

## Backend Overview

`quelo-backend` is a modular monolithic NestJS 11 API backed by PostgreSQL and Prisma ORM. Key responsibilities include:

- **Unified Identity & RBAC**: JWT authentication with `bcryptjs` password verification (compatible with legacy `$2a$`/`$2b$`/`$2y$` BCrypt hashes) and role-based access control.
- **SmartQueue Engine**: Remote/onsite digital queue joining, sequential ticket numbering (`{prefix}-001`), automatic queue position recalculation, estimated wait calculation, one-tap operator desk controls, and real-time Socket.IO broadcasts.
- **Lost & Found & Private Claims**: Public lost/found item discovery with multi-photo support, paired with protected ownership claims restricted to verified institution staff.
- **Live Bus Tracking**: Validated GPS coordinate ingestion (`POST /api/tracking/update`), persistence to PostgreSQL, freshness metadata (`ageSeconds`, `isStale`), Socket.IO broadcasting, and a strictly dev-only waypoint simulator.
- **Platform Governance**: Institution application workflow (`PENDING` -> `APPROVED` / `REJECTED` / `SUSPENDED`), user role administration, and immutable audit logging.

---

## Technology Stack

| Layer | Technology | Version (from `package.json`) |
| :--- | :--- | :--- |
| Framework | NestJS (`@nestjs/core`, `common`, `platform-express`) | `^11.0.1` |
| Language | TypeScript | `^5.7.3` |
| ORM & Database | Prisma (`@prisma/client`, `prisma`) + PostgreSQL | `^6.4.1` |
| Authentication | `@nestjs/jwt`, `@nestjs/passport`, `passport-jwt`, `bcryptjs` | `^11.0.0` / `^2.4.3` |
| Realtime | `@nestjs/websockets`, `@nestjs/platform-socket.io`, `socket.io` | `^11.0.1` / `^4.8.1` |
| Validation | `class-validator`, `class-transformer` | `^0.14.1` / `^0.5.1` |
| API Docs | `@nestjs/swagger` (OpenAPI UI at `/swagger-ui`) | `^11.0.5` |
| Scheduling | `@nestjs/schedule` | `^6.0.0` |
| Testing | Jest + `ts-jest` + Supertest | `^29.7.0` |

---

## Architecture & Module Organization

All HTTP routes are served under the global prefix `/api` (configured in `src/main.ts`), while Swagger documentation is mounted at `/swagger-ui` and uploaded static images at `/uploads`.

```text
quelo-backend/
├── prisma/
│   └── schema.prisma                 # PostgreSQL models mapped to existing tables
├── src/
│   ├── common/
│   │   ├── decorators/               # @CurrentUser(), @Roles()
│   │   ├── filters/                  # GlobalHttpExceptionFilter
│   │   └── guards/                   # JwtAuthGuard, OptionalJwtAuthGuard, RolesGuard
│   ├── database/                     # Global PrismaService & DatabaseModule
│   ├── auth/                         # Register, Login, /me, /me/avatar, JwtStrategy
│   ├── institutions/                 # Institutions, branches, services, stats, applications
│   ├── queues/                       # SmartQueue tickets, operator desk & QueuesGateway
│   ├── lost-found/                   # Lost/Found items, multi-images & private claims
│   ├── buses/                        # Bus fleet CRUD
│   ├── tracking/                     # GPS ingestion, TrackingGateway & dev simulator
│   ├── uploads/                      # Multipart image validation, disk storage & deletion
│   ├── notifications/                # User notifications retrieval & read status
│   ├── admin/                        # Platform Admin overview, approvals, users & audit logs
│   ├── audit/                        # Global AuditService writing to quelo_audit_logs
│   ├── health/                       # /api/health database connectivity check
│   ├── app.module.ts
│   └── main.ts
├── .env.example
├── nest-cli.json
├── package.json
└── tsconfig.json
```

---

## Database & Prisma Schema

Configured in `prisma/schema.prisma` (`postgresql` datasource reading `DATABASE_URL`).

| Prisma Model | Purpose | Key Fields & Relations |
| :--- | :--- | :--- |
| `users` | Unified accounts | `id`, `email` (unique), `username` (unique), `password` (BCrypt), `first_name`, `last_name`, `phone_number`, `avatar_url`, `role`, `notifications[]` |
| `quelo_institutions` | Organizations & clinics | `id`, `name`, `category`, `city`, `country`, `image_url`, `status` (`PENDING` \| `APPROVED` \| `SUSPENDED` \| `REJECTED`), `owner_user_id` |
| `quelo_branches` | Institution locations | `id`, `institution_id`, `name`, `address`, `opening_hours`, `active` |
| `quelo_queue_services` | Queue service lines | `id`, `institution_id`, `branch_id`, `name`, `code_prefix`, `avg_service_minutes`, `active` |
| `quelo_queue_tickets` | Digital queue tickets | `id`, `ticket_number`, `user_id`, `institution_id`, `service_id`, `join_mode`, `status`, `queue_position`, `estimated_wait_minutes`, `counter_name` |
| `quelo_lost_found_items` | Lost & Found listings | `id`, `type` (`LOST` \| `FOUND`), `title`, `category`, `location`, `image_url`, `status` (`OPEN` \| `RECOVERED`), `images[]` |
| `quelo_lost_found_images` | Multi-photo gallery URLs | `id`, `item_id` (cascade delete -> `quelo_lost_found_items`), `url`, `sort_order` |
| `quelo_ownership_claims` | Private ownership proofs | `id`, `item_id`, `institution_id`, `claimant_user_id`, `claimant_email`, `claimant_phone`, `proof_details`, `status` (`PENDING` \| `APPROVED` \| `REJECTED`) |
| `quelo_audit_logs` | Governance audit trail | `id`, `actor_email`, `actor_role`, `action`, `target_type`, `target_id`, `details`, `timestamp` |
| `buses` | Transit vehicles | `id`, `plate_number` (unique), `capacity`, `status`, `bus_type`, `tracking[]` |
| `tracking` | Persisted GPS updates | `id`, `bus_id` (-> `buses`), `latitude`, `longitude`, `timestamp` |
| `notifications` | User alerts | `id`, `user_id` (-> `users`), `message`, `type`, `is_read`, `created_at` |

### Prisma Workflow Commands

- `npx prisma generate` — Regenerates the typed Prisma Client in `node_modules/@prisma/client` after schema edits.
- `npx prisma db pull` — Introspects the PostgreSQL database into `prisma/schema.prisma`.
- `npx prisma db push` — Pushes additive schema changes to PostgreSQL. *(Avoid `--force-reset` on populated databases to preserve existing records and legacy constraints.)*

---

## Authentication & Authorization

- **JWT Strategy (`src/auth/strategies/jwt.strategy.ts`)**: Extracts `Bearer <token>` from `Authorization`, validates signature against `JWT_SECRET`, and loads the user by `email` (`sub`).
- **Role Normalization (`RolesGuard`)**: Supports both Quelo roles (`USER`, `OPERATOR`, `INSTITUTION_ADMIN`, `PLATFORM_ADMIN`) and legacy aliases (`PASSENGER` -> `USER`, `DRIVER` -> `OPERATOR`, `ADMIN` -> `PLATFORM_ADMIN`).
- **Privilege Escalation Prevention**: `POST /api/auth/register` always persists `role: 'USER'` regardless of any `role` field supplied in the request body. Elevated roles (`OPERATOR`, `INSTITUTION_ADMIN`, `PLATFORM_ADMIN`) are assigned only by a `PLATFORM_ADMIN` via `PUT /api/quelo/platform/users/:id/role`.

---

## REST API Reference

Base URL: `http://localhost:8080/api` (interactive Swagger UI at `http://localhost:8080/swagger-ui`).

### Health
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Returns service runtime (`nestjs`) and live PostgreSQL connectivity (`SELECT 1`). |

### Authentication (`/api/auth`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new `USER` account (`firstName`, `lastName`, `username`, `email`, `password`, optional `phoneNumber`). |
| `POST` | `/api/auth/login` | Public | Authenticate with `email` or `username` + `password`; returns `{ token, role, user }`. |
| `GET` | `/api/auth/me` | JWT | Fetch the authenticated user profile. |
| `PUT` | `/api/auth/me/avatar` | JWT | Update or clear `avatarUrl` on the authenticated user. |

<details>
<summary>Example: Login Request &amp; Response</summary>

```json
// POST /api/auth/login
{
  "email": "alex@example.com",
  "password": "YourPassword123"
}
```

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "role": "USER",
  "user": {
    "id": 12,
    "email": "alex@example.com",
    "username": "alexmorgan",
    "firstName": "Alex",
    "lastName": "Morgan",
    "phoneNumber": "+250788000100",
    "avatarUrl": null,
    "role": "USER"
  }
}
```
</details>

### Institutions (`/api/quelo/institutions`)
| Method | Endpoint | Auth / Role | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/quelo/institutions` | Public | List all `APPROVED` institutions with branch, service, and waiting counts. |
| `GET` | `/api/quelo/institutions/:id` | Public | Get institution details, branches, and services. |
| `POST` | `/api/quelo/institutions/apply` | Optional JWT | Submit a new institution application (`status: PENDING`) and record an audit log. |
| `GET` | `/api/quelo/institutions/:id/branches` | Public | List branches for an institution. |
| `POST` | `/api/quelo/institutions/:id/branches` | `INSTITUTION_ADMIN`, `PLATFORM_ADMIN` | Create a branch (`name`, optional `address`, `openingHours`). |
| `DELETE` | `/api/quelo/institutions/branches/:branchId` | `INSTITUTION_ADMIN`, `PLATFORM_ADMIN` | Delete a branch (`204 No Content`). |
| `GET` | `/api/quelo/institutions/:id/services` | Public | List queue services with live `waitingCount` and `estimatedWaitMinutes`. |
| `POST` | `/api/quelo/institutions/:id/services` | `INSTITUTION_ADMIN`, `PLATFORM_ADMIN` | Create a queue service (`name`, `codePrefix`, `avgServiceMinutes`, `branchId`). |
| `DELETE` | `/api/quelo/institutions/services/:serviceId` | `INSTITUTION_ADMIN`, `PLATFORM_ADMIN` | Delete a queue service (`204 No Content`). |
| `GET` | `/api/quelo/institutions/:id/stats` | Public | Operational queue counts and completion rate for an institution. |

### SmartQueue (`/api/quelo/queues`)
| Method | Endpoint | Auth / Role | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/quelo/queues/join` | Optional JWT | Issue a ticket (`serviceId`, `joinMode: REMOTE \| ONSITE`, optional `guestName`) and broadcast update. |
| `GET` | `/api/quelo/queues/my-tickets` | Optional JWT | Get the authenticated user's queue tickets. |
| `GET` | `/api/quelo/queues/service/:serviceId/live` | Public | Get `nowServing`, `waitingCount`, and ordered `waitingTickets` for a service. |
| `GET` | `/api/quelo/queues/institution/:institutionId` | `OPERATOR`, `INSTITUTION_ADMIN`, `PLATFORM_ADMIN` | List all queue tickets for an institution. |
| `POST` | `/api/quelo/queues/service/:serviceId/call-next` | `OPERATOR`, `INSTITUTION_ADMIN`, `PLATFORM_ADMIN` | Call the next `WAITING` ticket to a counter (`counterName`), recalculate positions, and broadcast. |
| `PUT` | `/api/quelo/queues/:ticketId/status` | `OPERATOR`, `INSTITUTION_ADMIN`, `PLATFORM_ADMIN` | Transition ticket status (`WAITING`, `CALLED`, `SERVING`, `COMPLETED`, `SKIPPED`, `CANCELLED`). |
| `DELETE` | `/api/quelo/queues/:ticketId/cancel` | Optional JWT | Cancel a ticket, recalculate remaining positions, and broadcast. |

### Lost & Found (`/api/quelo/lost-found`)
| Method | Endpoint | Auth / Role | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/quelo/lost-found/items` | Public | Browse items with query filters (`type`, `category`, `institutionId`, `q`) and image galleries. |
| `GET` | `/api/quelo/lost-found/items/:id` | Public | Fetch single item details with `imageUrls`. |
| `POST` | `/api/quelo/lost-found/items` | Optional JWT | Report a `LOST` or `FOUND` item with up to 5 `imageUrls`. |
| `GET` | `/api/quelo/lost-found/my-items` | Optional JWT | List items reported by the current user. |
| `POST` | `/api/quelo/lost-found/items/:itemId/claims` | Optional JWT | Submit a private ownership claim (`proofDetails`, optional `claimantName`, `claimantEmail`, `claimantPhone`, `identifyingMarks`). |
| `GET` | `/api/quelo/lost-found/my-claims` | Optional JWT | List claims submitted by the current user. |
| `GET` | `/api/quelo/lost-found/claims` | `OPERATOR`, `INSTITUTION_ADMIN`, `PLATFORM_ADMIN` | List all private ownership claims for staff review. |
| `GET` | `/api/quelo/lost-found/institution/:institutionId/claims` | `OPERATOR`, `INSTITUTION_ADMIN`, `PLATFORM_ADMIN` | List private claims scoped to an institution. |
| `PUT` | `/api/quelo/lost-found/claims/:claimId/review` | `OPERATOR`, `INSTITUTION_ADMIN`, `PLATFORM_ADMIN` | Approve or reject a claim (`status: APPROVED \| REJECTED`, `reviewNotes`); approving marks the item `RECOVERED` and writes an audit log. |

### Buses, Live Tracking, Uploads, Notifications & Platform Admin
| Module | Endpoints | Auth / Role |
| :--- | :--- | :--- |
| **Buses** (`/api/buses`) | `GET /`, `GET /:id` (Public); `POST /`, `PUT /:id`, `DELETE /:id` (`INSTITUTION_ADMIN`, `PLATFORM_ADMIN`) | Fleet vehicle management |
| **Tracking** (`/api/tracking`) | `POST /update` (`OPERATOR`, `INSTITUTION_ADMIN`, `PLATFORM_ADMIN`); `GET /bus/:busId`, `GET /` (Public) | Validated GPS ingestion & freshness |
| **Uploads** (`/api/uploads`) | `POST /images` (Optional JWT, multipart `files`); `DELETE /images/:filename` (JWT) | Validated image storage (`/uploads/*`) |
| **Notifications** (`/api/notifications`) | `GET /user/:userId`, `PUT /:notificationId/read` (JWT) | User notification inbox |
| **Platform Admin** (`/api/quelo/platform`) | `GET /overview`, `GET /institutions`, `PUT /institutions/:id/status`, `GET /users`, `PUT /users/:id/role`, `GET /audit-logs` (`PLATFORM_ADMIN`) | Global governance & approvals |

---

## WebSocket Gateways & Realtime Protocol

Quelo uses **Socket.IO** (`@nestjs/platform-socket.io`) rather than STOMP/SockJS.

### 1. Live Bus Tracking Gateway (`/ws/tracking`)
- **Connection URL**: `ws://localhost:8080/ws/tracking` (clients automatically join room `live-bus` on connect)
- **Client -> Server Events**:
  - `bus:subscribe` (`{ busId?: number }`) — Join `bus:{busId}` (or `live-bus` when omitted).
  - `bus:unsubscribe` (`{ busId?: number }`) — Leave `bus:{busId}` (or `live-bus`).
- **Server -> Client Event**:
  - `bus:location` — Emitted to `live-bus` and `bus:{busId}` with payload:
    ```json
    {
      "busId": 1,
      "latitude": -1.9441,
      "longitude": 30.0619,
      "timestamp": "2026-12-14T11:30:00.000Z",
      "source": "gps"
    }
    ```

### 2. SmartQueue Gateway (`/ws/queues`)
- **Connection URL**: `ws://localhost:8080/ws/queues`
- **Client -> Server Events**:
  - `queue:subscribe` (`{ serviceId: number }`) — Join room `service:{serviceId}`.
  - `queue:unsubscribe` (`{ serviceId: number }`) — Leave room `service:{serviceId}`.
- **Server -> Client Event**:
  - `queue:updated` — Emitted whenever a visitor joins, is called, served, skipped, completed, or cancels. Payload matches `GET /api/quelo/queues/service/:serviceId/live`.

---

## Live Bus Tracking

- **Real GPS Ingestion**: `POST /api/tracking/update` validates `busId >= 1`, `latitude` in `[-90, 90]`, and `longitude` in `[-180, 180]`, persists coordinates to the `tracking` table (`source: 'gps'`), caches the latest position in memory, and emits `bus:location`.
- **Freshness Indicators**: `GET /api/tracking/bus/:busId` and `GET /api/tracking` attach `ageSeconds` and `isStale` (`true` when older than `120` seconds).
- **Development-Only Simulator**: `TrackingSimulatorService` (`src/tracking/tracking.scheduler.ts`) is **disabled by default** (`ENABLE_BUS_SIMULATOR=false`) and strictly blocked when `NODE_ENV=production`. In development, it steps deterministically through fixed waypoints without writing synthetic coordinates to PostgreSQL.

---

## Uploads & File Storage

- Handled by `UploadsModule` (`src/uploads/uploads.service.ts` & `uploads.controller.ts`) using `multer` memory buffers:
  - **Accepted MIME types**: `image/jpeg`, `image/jpg`, `image/png`, `image/webp`, `image/gif`.
  - **Limits**: Max `5 MB` per file, max `5` files per request.
  - **Storage**: Saved to `UPLOAD_DIR` (defaults to `./uploads`) with randomized filenames (`{timestamp}-{randomHex}.{ext}`) and served statically at `/uploads/*`. Only URLs are stored in PostgreSQL (`quelo_lost_found_images`, `quelo_lost_found_items.image_url`, `users.avatar_url`).
  - **Safe Deletion**: `DELETE /api/uploads/images/:filename` requires JWT authentication and enforces strict `path.basename` + regex checks to prevent path traversal.

---

## Notifications & Audit Logging

- **Notifications**: `NotificationsService` persists and updates read state in the `notifications` table.
- **Audit Trail**: `AuditService` (`@Global()`) writes immutable entries to `quelo_audit_logs` on institution applications, institution status approvals/suspensions/rejections, ownership claim decisions, and user role updates.

---

## Environment Variables

Defined in `.env.example`:

| Variable | Example / Default | Description |
| :--- | :--- | :--- |
| `PORT` | `8080` | HTTP and Socket.IO server port. |
| `NODE_ENV` | `development` | Runtime environment (`development` \| `production`). Disables simulator when `production`. |
| `FRONTEND_ORIGIN` | `http://localhost:5173` | Allowed CORS origin for the frontend application. |
| `DATABASE_URL` | `postgresql://postgres:your_password@localhost:5432/movia_db?schema=public` | PostgreSQL connection string used by Prisma. |
| `JWT_SECRET` | *(strong random 32+ char string)* | Secret used to sign and verify JWT tokens. |
| `JWT_EXPIRES_IN` | `24h` | JWT expiration window. |
| `GOOGLE_CLIENT_ID` | *(optional)* | Google OAuth 2.0 client ID for future/optional OAuth verification. |
| `ENABLE_BUS_SIMULATOR` | `false` | Enables development waypoint simulator when `true` and `NODE_ENV !== 'production'`. |
| `BUS_SIMULATOR_INTERVAL_MS` | `3000` | Interval in milliseconds for the development simulator (minimum `2000`). |
| `UPLOAD_DIR` | `uploads` *(optional in code)* | Local filesystem directory for uploaded images. |

---

## Installation & Local Development

1. **Clone and install packages**
   ```bash
   git clone https://github.com/Kaliza-e/quelo-backend.git
   cd quelo-backend
   npm install
   ```
   Installs NestJS, Prisma, Socket.IO, Passport/JWT, and Jest dependencies.

2. **Configure environment**
   ```bash
   cp .env.example .env
   ```
   Set `DATABASE_URL` to your PostgreSQL instance and replace `JWT_SECRET` with a secure secret.

3. **Generate Prisma Client**
   ```bash
   npx prisma generate
   ```
   Compiles the typed Prisma Client matching `prisma/schema.prisma`.

4. **Start the development server**
   ```bash
   npm run start:dev
   ```
   Starts NestJS in watch mode (`http://localhost:8080/api`, Swagger UI at `http://localhost:8080/swagger-ui`).

---

## Build & Testing

| Command | Script | Purpose |
| :--- | :--- | :--- |
| `npm run build` | `nest build` | Compiles TypeScript sources into `dist/`. |
| `npm run start:prod` | `node dist/main` | Runs the compiled production bundle. |
| `npm test` | `jest` | Runs unit test suites (`auth.service.spec.ts`, `queues.service.spec.ts`, `tracking.service.spec.ts`, `uploads.service.spec.ts`). |
| `npm run test:e2e` | `jest --config ./test/jest-e2e.json` | Runs end-to-end Jest configuration if e2e specs are present. |

---

## Production Deployment

1. Set `NODE_ENV=production`, a strong `JWT_SECRET`, production `DATABASE_URL`, and production `FRONTEND_ORIGIN`.
2. Ensure `ENABLE_BUS_SIMULATOR=false` (production mode also enforces simulator deactivation).
3. Mount persistent disk storage for `UPLOAD_DIR` (or configure an external volume) so uploaded Lost & Found and profile images survive container restarts.
4. Build and start:
   ```bash
   npm ci
   npx prisma generate
   npm run build
   npm run start:prod
   ```

---

## Error Handling & Troubleshooting

- **Global Exception Filter**: `GlobalHttpExceptionFilter` normalizes errors into `{ statusCode, message, path, timestamp }`.
- **`EPERM` during `npx prisma generate` on Windows**: Stop any running `node` / `npm run start:dev` backend process holding a lock on `node_modules/.prisma/client/query_engine-windows.dll.node`, then re-run `npx prisma generate`.
- **Database connection failure**: Verify PostgreSQL is running, `DATABASE_URL` credentials and database name are accurate, and check `GET /api/health` (`database: "up"`).
- **CORS blocked in browser**: Ensure `FRONTEND_ORIGIN` matches the exact protocol, host, and port of your frontend.

---

## Security Considerations

- Passwords are hashed with `bcryptjs` (cost factor `10`) and never serialized in API responses.
- Self-registration hardcodes `role: 'USER'` to block privilege escalation.
- Input payloads are stripped and validated globally via `ValidationPipe({ whitelist: true, transform: true })`.
- File uploads enforce MIME-type allowlists, 5 MB file caps, randomized filenames, and path-traversal sanitization.
- Never commit `.env` files, database credentials, or JWT secrets to version control.

---

## Contributing

1. Fork [quelo-backend](https://github.com/Kaliza-e/quelo-backend) and create a feature branch (`git checkout -b feat/your-change`).
2. Add DTO validation (`class-validator`), Swagger decorators, and unit tests (`*.spec.ts`) for new services.
3. Run `npm run build` and `npm test` before submitting a pull request.
