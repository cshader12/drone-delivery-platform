# Drone Delivery Platform

B2B SaaS platform for drone companies to manage fleet, deliveries, and insurance for hospital operations.

## Stack

- **Frontend**: Next.js 14+ with React 18, TypeScript, Tailwind CSS
- **Backend**: Node.js with Express, TypeScript, Prisma ORM
- **Database**: PostgreSQL with PostGIS
- **Real-time**: Socket.io WebSockets with Redis
- **Auth**: JWT with refresh tokens, RBAC

## Project Structure

```
.
├── apps/
│   ├── web/         # Next.js frontend
│   └── server/      # Express backend
├── packages/
│   ├── database/    # Prisma schemas & migrations
│   ├── types/       # Shared TypeScript types
│   └── utils/       # Shared utilities
└── docker/          # Docker configuration
```

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL 14+
- Redis 7+
- pnpm 9+

### Installation

```bash
# Install dependencies
pnpm install

# Set up environment variables
cp .env.example .env

# Set up database
cd apps/server
pnpm exec prisma migrate dev
```

### Development

```bash
# Start all services
pnpm dev

# Frontend: http://localhost:3000
# Backend: http://localhost:3001
```

## Phase 1: Foundation (In Progress)

- [x] Monorepo setup with turbo and pnpm
- [x] Database schema with Prisma
- [ ] Express server with middleware
- [ ] JWT authentication
- [ ] Next.js app structure
- [ ] TypeScript types and utilities

## License

MIT
