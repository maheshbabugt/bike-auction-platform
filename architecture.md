# Architecture

## Overview

The Bike Auction Platform is a full-stack auction application with a React frontend, an Express backend, PostgreSQL persistence through Prisma, Redis-backed rate limiting support, and Socket.IO for real-time auction room updates.

The system is split into two independently runnable apps:

- `frontend/`: Vite, React, TypeScript, Tailwind CSS, React Router, React Query, Axios, Socket.IO client.
- `backend/`: Node.js, Express, TypeScript, Prisma, PostgreSQL, Socket.IO, JWT authentication, Zod validation.

## High-Level Flow

1. Buyers and admins authenticate through the backend auth API.
2. The frontend stores the JWT token and attaches it as a Bearer token through the Axios API client.
3. Public users can browse bikes and auctions.
4. Buyers can place bids on live auctions.
5. Admins can manage bikes, create auctions, and start, end, or cancel auction lifecycle states.
6. Socket.IO broadcasts bid and auction state changes to users inside an auction room.
7. A backend lifecycle job automatically starts scheduled auctions and ends expired live auctions.

## Frontend Architecture

The frontend is organized around pages, shared components, API clients, context, sockets, types, and utility helpers.

Important folders:

- `src/api`: Axios client and typed API wrappers for auth, bikes, auctions, bids, and admin stats.
- `src/components`: Reusable UI components such as cards, route guards, timers, bid history, image handling, layout, and form controls.
- `src/context`: Authentication context for token, user, login, register, logout, and `loadMe`.
- `src/pages`: Route-level screens for home, login, register, auctions, auction details, buyer dashboard, and admin management.
- `src/socket`: Socket.IO client setup.
- `src/types`: Shared TypeScript types matching backend data shapes.
- `src/utils`: Formatting and helper functions.

Routes:

- `/`: home marketplace overview.
- `/login`: login.
- `/register`: buyer registration.
- `/auctions`: auction listing with search and status filters.
- `/auctions/:id`: auction details and real-time bidding.
- `/buyer/dashboard`: protected buyer bid dashboard.
- `/admin`: admin dashboard.
- `/admin/bikes`: admin bike CRUD.
- `/admin/auctions`: admin auction management.

## Backend Architecture

The backend follows a module-based Express structure.

Important folders:

- `src/config`: environment, Prisma, and Redis configuration.
- `src/middlewares`: authentication, role checks, rate limiting, and centralized error handling.
- `src/modules/auth`: registration, login, and current-user APIs.
- `src/modules/bikes`: public bike listing/details and admin bike CRUD.
- `src/modules/auctions`: public auction listing/details/bids and admin auction lifecycle APIs.
- `src/modules/bids`: authenticated buyer bid history.
- `src/modules/admin`: dashboard statistics.
- `src/jobs`: auction lifecycle automation.
- `src/sockets`: Socket.IO auction room events.
- `src/utils`: API response, logging, and custom error helpers.

The backend exposes:

- `GET /health`
- `/api/auth`
- `/api/bikes`
- `/api/auctions`
- `/api/bids`
- `/api/admin/dashboard`
- `/api/admin/bikes`
- `/api/admin/auctions`

## Data Model

The Prisma schema defines:

- `User`: buyer/admin accounts with role-based access.
- `Bike`: inventory records managed by admins.
- `Auction`: auction state, timing, current highest bid, minimum increment, and optional winner.
- `Bid`: immutable bid records linked to users and auctions.
- `AuditLog`: admin/system action history.

Key enums:

- `Role`: `BUYER`, `ADMIN`
- `AuctionStatus`: `SCHEDULED`, `LIVE`, `ENDED`, `CANCELLED`
- `FuelType`: `PETROL`, `DIESEL`, `ELECTRIC`, `CNG`
- `BikeCondition`: `EXCELLENT`, `GOOD`, `FAIR`, `POOR`

## Authentication And Authorization

Authentication uses JWTs. Passwords are hashed with bcrypt. The frontend persists the token locally and sends it through the `Authorization: Bearer <token>` header.

Authorization is role based:

- Buyers can place bids and view their dashboard.
- Admins can manage inventory, manage auctions, and view dashboard stats.
- Admins are blocked from placing bids.

## Bidding And Concurrency

Bid placement is handled by the backend in a PostgreSQL transaction. The service locks the auction row before validating and writing the bid so simultaneous bid attempts cannot corrupt `currentHighestBid`.

Bid validation checks include:

- authenticated buyer account
- live auction status
- auction has not ended
- bid amount is at least current highest bid plus minimum increment

## Real-Time Updates

Socket.IO is used for auction room updates.

Client events:

- `join_auction`
- `leave_auction`

Server events:

- `bid_placed`
- `auction_started`
- `auction_ended`
- `auction_cancelled`

The auction detail page listens to these events and updates current bid, bid history, winner information, and bidding availability.

## Auction Lifecycle

The backend starts an auction lifecycle job when the server starts. It transitions scheduled auctions to live when their start time is reached and ends live auctions after their end time.

Admins can also manually start, end, or cancel auctions through admin endpoints.

## Security And Reliability

Implemented protections include:

- Helmet security headers.
- CORS restricted by `FRONTEND_URL`.
- Zod request validation.
- Centralized error responses.
- JWT-based auth middleware.
- Role-based admin/buyer route guards.
- Bid rate limiting.
- Transactional bid writes.

## Build Artifacts

The backend Prisma Client is generated into `backend/src/generated/prisma` and imported by backend source files. The backend build copies this generated client into `dist/generated/prisma`, so this generated source folder is currently part of the working application structure.
