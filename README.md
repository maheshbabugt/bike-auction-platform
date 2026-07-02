# Bike Auction Platform

## Auth Endpoint Manual Testing

Start the backend, then test these endpoints against `http://localhost:5000`.

### Register

```powershell
Invoke-RestMethod -Method Post -Uri "http://localhost:5000/api/auth/register" -ContentType "application/json" -Body '{"name":"Test Buyer","email":"buyer@example.com","password":"password123"}'
```

### Login

```powershell
$login = Invoke-RestMethod -Method Post -Uri "http://localhost:5000/api/auth/login" -ContentType "application/json" -Body '{"email":"buyer@example.com","password":"password123"}'
$login.data.token
```

### Current User

```powershell
Invoke-RestMethod -Method Get -Uri "http://localhost:5000/api/auth/me" -Headers @{ Authorization = "Bearer $($login.data.token)" }
```

## Demo Credentials

After running the backend seed, use these demo accounts:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@bikeauction.com` | `Admin@123` |
| Buyer | `buyer@bikeauction.com` | `Buyer@123` |
| Buyer | `buyer2@bikeauction.com` | `Buyer@123` |

## Bike API

Public endpoints:

- `GET /api/bikes`
- `GET /api/bikes/:id`

Optional list query parameters: `search`, `brand`, `fuelType`, `condition`, `page`, `limit`.

Admin endpoints require `Authorization: Bearer <admin_token>`:

- `POST /api/admin/bikes`
- `PUT /api/admin/bikes/:id`
- `DELETE /api/admin/bikes/:id`

Example admin bike creation:

```powershell
$adminLogin = Invoke-RestMethod -Method Post -Uri "http://localhost:5000/api/auth/login" -ContentType "application/json" -Body '{"email":"admin@bikeauction.com","password":"Admin@123"}'
Invoke-RestMethod -Method Post -Uri "http://localhost:5000/api/admin/bikes" -Headers @{ Authorization = "Bearer $($adminLogin.data.token)" } -ContentType "application/json" -Body '{"brand":"TVS","model":"Apache RTR 200","year":2022,"registrationNumber":"KA06TV2006","kmsDriven":9000,"fuelType":"PETROL","condition":"GOOD","basePrice":110000,"imageUrl":"https://images.unsplash.com/photo-1558981806-ec527fa84c39","description":"Demo admin-created bike"}'
```

## Auction API

Public endpoints:

- `GET /api/auctions`
- `GET /api/auctions/:id`
- `GET /api/auctions/:id/bids`
- `POST /api/auctions/:auctionId/bids` requires a buyer token and is rate limited to 5 bids per 10 seconds.

Admin endpoints require `Authorization: Bearer <admin_token>`:

- `POST /api/admin/auctions`
- `POST /api/admin/auctions/:id/start`
- `POST /api/admin/auctions/:id/end`
- `POST /api/admin/auctions/:id/cancel`

Starting an auction manually allows an admin override even when the scheduled `startTime` is still in the future.

## Bid API

- `POST /api/auctions/:auctionId/bids` with body `{ "amount": 150000 }`
- `GET /api/bids/me` returns the authenticated buyer's bid history with auction and bike details.

Bids are placed inside a PostgreSQL transaction with row-level locking on the auction row so simultaneous bids cannot corrupt `currentHighestBid`.

## Auction Socket Events

Clients can connect with Socket.IO and use:

- `join_auction` with `{ "auctionId": "..." }`
- `leave_auction` with `{ "auctionId": "..." }`

Server emits room events: `bid_placed`, `auction_started`, `auction_ended`, and `auction_cancelled`.

## Testing

Backend tests use Jest, Supertest, and the configured PostgreSQL database. Test records use unique emails and registration numbers, then clean up only those records after the run.

Run from `backend/`:

```powershell
npm test
```

Manual concurrency check for bid row locking:

```powershell
npm run test:concurrency
```

The concurrency script creates a temporary live auction, submits two simultaneous bids, verifies the final highest bid, and removes its own test data.
