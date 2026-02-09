# Kisan Suraksha 🌾

A smart digital platform to **protect, support, and empower farmers** with emergency safety alerts, weather & disaster warnings, crop advisory, and government scheme information.

## Features

- **Emergency SOS** – One-tap SOS with optional location sharing
- **Weather alerts** – Real-time weather (Open-Meteo API) and 3-day forecast
- **Location-based alerts** – System alerts filtered by district/state
- **Crop & farm management** – Add farms and crops for better advisories
- **Government schemes** – List of schemes and insurance (PM-KISAN, PMFBY, KCC, etc.)
- **Admin** – Manage farmers, SOS alerts, publish alerts, view area-wise crop analytics

## Tech Stack

| Layer      | Technology        |
|-----------|--------------------|
| Frontend  | React (Vite)       |
| Backend   | Node.js, Express   |
| Database  | MySQL              |
| Auth      | JWT                |
| Weather   | Open-Meteo API     |

## Project structure

```
├── frontend/          # React app (port 3000)
├── backend/           # Express API (port 4000)
│   ├── src/
│   │   ├── routes/    # auth, farmer, admin, alerts, schemes, weather
│   │   ├── middleware/
│   │   └── config/
│   └── database/
│       ├── schema.sql
│       └── seed-admin.js
└── README.md
```

## Setup

### 1. Database (MySQL)

Create database and tables:

```bash
mysql -u root -p < backend/database/schema.sql
```

Create admin user (phone: `9999999999`, password: `admin123`):

```bash
cd backend && node database/seed-admin.js
```

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env: DB_HOST, DB_USER, DB_PASSWORD, DB_NAME, JWT_SECRET
npm install
npm run dev
```

API runs at **http://localhost:4000**.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

App runs at **http://localhost:3000**. API requests are proxied to the backend.

## User roles

- **Farmer** – Register, add farms/crops, view weather & alerts, send SOS, view schemes.
- **Admin** – Login with seeded admin account; manage farmers, SOS, publish alerts, view analytics.

## API overview

| Method | Path | Description |
|--------|------|-------------|
| POST | /api/auth/register | Farmer registration |
| POST | /api/auth/login | Login (returns JWT) |
| GET | /api/farmer/profile | Current farmer profile |
| GET/POST | /api/farmer/farms | List / add farm |
| GET/POST | /api/farmer/crops | List / add crop |
| GET | /api/weather | Weather (uses farm location or default India) |
| GET | /api/alerts | Alerts for farmer's area |
| POST | /api/alerts/sos | Send SOS (auth) |
| GET | /api/schemes | Public list of schemes |
| GET | /api/admin/farmers | List farmers (admin) |
| GET/PATCH | /api/admin/sos | List / update SOS (admin) |
| POST | /api/admin/alerts | Publish system alert (admin) |
| GET | /api/admin/analytics/crops | Area-wise crop summary (admin) |

## Environment variables (backend)

- `PORT` – Server port (default 4000)
- `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` – MySQL
- `JWT_SECRET` – Secret for signing tokens
- `JWT_EXPIRES_IN` – e.g. `7d`

---

**Kisan Suraksha** – Reduce risk, loss, and uncertainty for farmers using technology.
