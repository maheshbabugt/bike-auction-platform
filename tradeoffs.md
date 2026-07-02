# Tradeoffs

## Generated Prisma Client Location

The Prisma Client is generated into `backend/src/generated/prisma` and imported by backend source files. This makes imports explicit and keeps the generated client near backend code, but it also means the generated folder is part of the current build path.

Tradeoff:

- Benefit: TypeScript imports work consistently with the configured Prisma output.
- Cost: Generated code is present under `src`.
- Future improvement: Update the build pipeline so Prisma generation always runs before TypeScript compilation, then safely ignore generated Prisma output if desired.

## JWT Storage

The frontend stores the JWT token in browser local storage and attaches it through Axios interceptors.

Tradeoff:

- Benefit: Simple SPA authentication model.
- Cost: Local storage tokens require careful XSS prevention.
- Future improvement: Consider secure HTTP-only cookies if the deployment model supports it.

## External Image URLs

Bike records use `imageUrl` strings instead of uploaded image files.

Tradeoff:

- Benefit: Faster implementation and no object-storage dependency.
- Cost: External URLs can break or load slowly.
- Future improvement: Add image upload, validation, resizing, and object storage.

## Socket.IO For Real-Time Bidding

Socket.IO is used for bid and auction status updates.

Tradeoff:

- Benefit: Reliable real-time UX with room-based events.
- Cost: Hosting must support WebSocket-style connections and sticky sessions may be needed if scaled horizontally.
- Future improvement: Add a shared Socket.IO adapter such as Redis adapter for multi-instance deployments.

## Auction Lifecycle Job In Backend Process

The lifecycle job runs inside the backend server process.

Tradeoff:

- Benefit: Simple deployment with no separate worker requirement.
- Cost: Multiple backend instances could run duplicate lifecycle checks unless guarded.
- Future improvement: Move lifecycle processing to a dedicated worker, queue, or database-scheduled job with distributed locking.

## PostgreSQL Transactions For Bid Safety

Bid placement uses database transactions and row-level locking around the auction row.

Tradeoff:

- Benefit: Correct highest-bid updates under simultaneous bids.
- Cost: Very high bid volume on one auction can serialize around that auction row.
- Future improvement: Add more detailed bid conflict feedback or queue hot-auction bids if needed.

## Admin-Only Inventory Management

Bike and auction creation are restricted to admins.

Tradeoff:

- Benefit: Keeps inventory quality controlled.
- Cost: No seller onboarding workflow.
- Future improvement: Add seller accounts, approval flows, and listing moderation.

## Minimal Deployment Automation

Deployment is documented but not fully automated with production Docker images or CI/CD.

Tradeoff:

- Benefit: Easier to understand and run locally.
- Cost: Production rollout requires manual setup.
- Future improvement: Add Dockerfiles, CI build checks, migration steps, and environment-specific deployment scripts.
