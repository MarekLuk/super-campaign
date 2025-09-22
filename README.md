# Manage Voucher Campaign

**Note: This project now uses PostgreSQL for voucher storage instead of in-memory storage.**
A minimal TypeScript/Express backend for managing voucher campaigns using PostgreSQL database.

Structure highlights:

- Clear layering: routes -> controllers -> services -> repositories
- Centralized validation with Zod and validate middleware
- Centralized error handling (AppError) and 404 handler
- Config via src/config/env.ts (PORT, BODY_LIMIT, LOG_FORMAT)
- Separate app factory (src/app.ts) and server bootstrap (src/server.ts) for testability
- Health (/health) and readiness (/ready) endpoints
- Graceful shutdown on SIGINT/SIGTERM

Features:

- Create campaign
- Batch-generate vouchers in a campaign
- List campaigns
- List vouchers (paginated)
- Delete campaign
- Download vouchers as CSV

## Project Structure

```
manage-voucher-campaign/
├── apps/
│   ├── frontend/ # React frontend application
│   └── backend/  # Node.js backend application
├── docker-compose.yml
└── README.md
```

## Getting Started

### Backend

1. Navigate to the backend directory:

`cd apps/backend`

2. Install dependencies:

`npm install`

3. Run in dev mode (ts-node + nodemon)

`npm run dev`

4. Or build and run

`npm run build`
`npm start`

## API

- POST /campaigns
  Body: { name, prefix (A-Z0-9), validFrom, validTo }
- GET /campaigns
- DELETE /campaigns/:id
- POST /campaigns/:id/vouchers/batch
  Body: { count, discount_type?, discount_value?, usage_limit? }
- GET /campaigns/:id/vouchers?page=1&pageSize=100
- GET /campaigns/:id/vouchers.csv

Voucher code format: PREFIX-XXXXXX (6 characters). Codes are unique globally across all campaigns.

### Curl examples

Assume the server runs locally on PORT=3000 (default). Adjust as needed.

- Health and readiness

```bash
curl -s http://localhost:3000/health
curl -s http://localhost:3000/ready
```

- Create a campaign

```bash
curl -s -X POST http://localhost:3000/campaigns \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Black Friday",
    "prefix": "BF2025",
    "validFrom": "2025-11-20T00:00:00.000Z",
    "validTo": "2025-11-30T23:59:59.999Z"
  }'
```

Response: 201 { id, name, prefix, validFrom, validTo, createdAt }

- List campaigns

```bash
curl -s http://localhost:3000/campaigns
```

- Delete a campaign

```bash
curl -i -X DELETE http://localhost:3000/campaigns/<campaignId>
```

Note: 204 on success, 404 if not found.

- Generate vouchers (batch)

Example: create 5 percentage discount vouchers

```bash
curl -s -X POST http://localhost:3000/campaigns/<campaignId>/vouchers/batch \
  -H "Content-Type: application/json" \
  -d '{
    "count": 5,
    "discount_type": "percentage",
    "discount_value": 15,
    "usage_limit": 1
  }'
```

Response: 201 { "created": <number> }

Example: create 3 fixed amount vouchers

```bash
curl -s -X POST http://localhost:3000/campaigns/<campaignId>/vouchers/batch \
  -H "Content-Type: application/json" \
  -d '{
    "count": 3,
    "discount_type": "fixed",
    "discount_value": 25.50,
    "usage_limit": 2
  }'
```

- List vouchers (paginated)

```bash
curl -s "http://localhost:3000/campaigns/<campaignId>/vouchers?page=1&pageSize=100"
```

Example response shape: { total, page, pageSize, data: [ { code, ... } ] }

- Download vouchers CSV

```bash
curl -sL "http://localhost:3000/campaigns/<campaignId>/vouchers.csv" -o vouchers-<campaignId>.csv
```

Notes:

- discount_type can be "percentage" or "fixed".
- pageSize is capped at 1000. Default page=1, pageSize=100.
- 404 is returned if a campaign is not found for list/download of vouchers or delete.

## Performance

Test creating 100k vouchers and downloading CSV; see:

```bash
npm test
```

which prints manual steps with curl commands.

### Frontend

1. Navigate to the frontend directory:

`cd apps/frontend`

2. Install dependencies:

`npm install`

3. Start the development server:

`npm start`

The frontend will be available at `http://localhost:3001`

## Running with Docker

### Steps

1. From the root directory, build and start the containers:
   `docker compose up --build`

2. To stop the containers:

`docker compose down`

### Other Useful Docker Commands

- View running containers:

`docker ps`

- Build without using cache:

`docker compose build --no-cache`
