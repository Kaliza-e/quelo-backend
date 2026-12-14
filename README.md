# quelo Backend (NestJS + TypeScript + Prisma)

Unified community services backend for **quelo** (*Connect. Access. Belong.*) powering **SmartQueue**, **Lost & Found**, **Live Bus Tracking**, **Institution Workspaces**, and **Platform Administration**.

## Stack
- **Runtime**: Node.js 22+ / TypeScript 5 / NestJS 11
- **Database**: PostgreSQL + Prisma ORM (preserving existing database tables & records)
- **Authentication**: JWT (`@nestjs/jwt` + Passport) + `bcryptjs` (compatible with existing BCrypt password hashes)
- **Realtime**: Socket.IO WebSocket Gateways (`/ws/tracking` and `/ws/queues`)
- **API Docs**: Swagger / OpenAPI at `/swagger-ui`

## Setup & Commands
```powershell
cd quelo-backend
cp .env.example .env   # configure DATABASE_URL and JWT_SECRET
npm install
npx prisma generate
npm run start:dev
```

## Build & Test
```powershell
npm run build
npm test
```

## Realtime Protocol (Socket.IO)
- **Live Bus Tracking** (`ws://localhost:8080/ws/tracking`):
  - Clients auto-join `live-bus` or emit `bus:subscribe` with `{ busId }`.
  - Server emits `bus:location` with `{ busId, latitude, longitude, timestamp, source }`.
  - Real GPS ingestion: `POST /api/tracking/update` (validated coordinates, persisted to PostgreSQL `tracking` table).
  - Dev-only simulator: disabled by default (`ENABLE_BUS_SIMULATOR=false`). Never enabled when `NODE_ENV=production`.
- **SmartQueue Live Updates** (`ws://localhost:8080/ws/queues`):
  - Clients emit `queue:subscribe` with `{ serviceId }`.
  - Server emits `queue:updated` whenever a ticket is joined, called, served, skipped, completed, or cancelled.
