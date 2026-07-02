# Deployment

## Prerequisites

- Node.js and npm.
- PostgreSQL database.
- Redis instance.
- Backend environment variables.
- Frontend environment variables.

For local infrastructure, the repository includes `docker-compose.yml` with PostgreSQL 16 and Redis 7.

```powershell
docker compose up -d
```

## Backend Environment

Create `backend/.env` from `backend/.env.example`.

Required variables:

```env
DATABASE_URL=
JWT_SECRET=
JWT_EXPIRES_IN=
FRONTEND_URL=
REDIS_URL=
PORT=
NODE_ENV=
```

Example local values:

```env
PORT=5000
NODE_ENV=development
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/bike_auction_db
JWT_SECRET=replace_this_with_a_long_secret
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:5173
REDIS_URL=redis://localhost:6379
```

## Frontend Environment

Create `frontend/.env` from `frontend/.env.example`.

Required variables:

```env
VITE_API_URL=
VITE_SOCKET_URL=
```

Example local values:

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

For production, set these to the deployed backend API and Socket.IO origin.

## Database Setup

From `backend/`:

```powershell
npm install
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

Notes:

- Commit `backend/prisma/migrations`.
- Commit `backend/prisma/schema.prisma`.
- Do not commit real `.env` files.
- Seed creates demo users and auction data for local/demo use.

Demo seed credentials:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@bikeauction.com` | `Admin@123` |
| Buyer | `buyer@bikeauction.com` | `Buyer@123` |
| Buyer | `buyer2@bikeauction.com` | `Buyer@123` |

## Local Development

Start backend:

```powershell
cd backend
npm install
npm run dev
```

Start frontend:

```powershell
cd frontend
npm install
npm run dev
```

Open the frontend at:

```text
http://localhost:5173
```

Backend health check:

```text
http://localhost:5000/health
```

## Production Build

Build backend:

```powershell
cd backend
npm install
npm run build
npm start
```

Build frontend:

```powershell
cd frontend
npm install
npm run build
```

The frontend build output is `frontend/dist`. Serve it through a static host such as Nginx, Netlify, Vercel, or another static hosting provider. Configure the host so all SPA routes fall back to `index.html`.

## Runtime Services

The backend must be able to reach:

- PostgreSQL through `DATABASE_URL`.
- Redis through `REDIS_URL`.
- The frontend origin configured in `FRONTEND_URL`.

The frontend must be able to reach:

- REST API through `VITE_API_URL`.
- Socket.IO server through `VITE_SOCKET_URL`.

## Deployment Checklist

1. Provision PostgreSQL.
2. Provision Redis.
3. Configure backend environment variables.
4. Configure frontend environment variables.
5. Install backend dependencies.
6. Generate Prisma Client.
7. Run database migrations.
8. Build backend.
9. Start backend.
10. Build frontend.
11. Serve frontend static files.
12. Verify `/health`.
13. Verify login, auction listing, auction detail, bidding, admin bike management, and admin auction management.

## Operational Notes

- The backend starts the auction lifecycle job when the server starts.
- Socket.IO must be supported by the backend hosting environment.
- If the frontend and backend are on different domains, make sure `FRONTEND_URL` exactly matches the frontend origin.
- Use a strong `JWT_SECRET` in production.
- Use HTTPS in production for both frontend and backend.
