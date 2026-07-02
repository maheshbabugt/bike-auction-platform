# Assumptions

## Product Assumptions

- The platform is focused on used motorcycle auctions.
- Users can browse auctions without logging in.
- Only authenticated buyers can place bids.
- Admin users manage all bike inventory and auction lifecycle actions.
- A bike can exist in inventory before being attached to an auction.
- A bike should not be deleted while it has a live or scheduled auction.
- Auction images are stored as external or absolute URLs in `imageUrl`; the app does not currently upload image files.

## User Roles

- `BUYER` is the default role for registered users.
- `ADMIN` accounts are created through seed data or database/admin setup, not through public registration.
- Admins can view dashboards and manage bikes/auctions.
- Admins cannot bid in buyer auctions.

## Auction Rules

- Auctions use four statuses: `SCHEDULED`, `LIVE`, `ENDED`, and `CANCELLED`.
- Bids are only allowed for `LIVE` auctions.
- A bid must be at least `currentHighestBid + minimumIncrement`.
- Auction winners are only meaningful after an auction ends.
- Manual admin lifecycle actions are allowed even though automated lifecycle jobs also exist.

## Technical Assumptions

- PostgreSQL is the source of truth for users, bikes, auctions, bids, and audit logs.
- Prisma is used as the database access layer.
- Redis is available for rate limiting or can be configured through `REDIS_URL`.
- The frontend and backend can run on separate origins.
- CORS is configured through `FRONTEND_URL`.
- JWT secrets and database URLs are provided through environment variables.
- `.env.example` files are safe to commit, while real `.env` files should not be committed.

## Local Development Assumptions

- Node.js and npm are installed.
- PostgreSQL and Redis are available either locally or through Docker Compose.
- Backend default local URL is `http://localhost:5000`.
- Frontend default local URL is `http://localhost:5173`.
- Frontend environment variables point to the backend API and Socket.IO server:
  - `VITE_API_URL=http://localhost:5000/api`
  - `VITE_SOCKET_URL=http://localhost:5000`

## Testing Assumptions

- Backend tests use the configured PostgreSQL database.
- Test records use unique emails and registration numbers and attempt to clean themselves up.
- The manual concurrency test creates temporary auction data, verifies bid locking, and removes its own records.

## Current Limitations

- There is no payment integration.
- There is no file upload pipeline for bike images.
- There is no email verification or password reset flow.
- Buyer registration is public, but admin creation is not exposed publicly.
- The app relies on server and database time for auction lifecycle correctness.
