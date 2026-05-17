# SpendWise AI — Personal Expense Tracker (MERN + TypeScript)

A clean, minimal, 2026-styled personal expense tracker with AI monthly reports.

## Stack
- **Backend:** Node.js, Express, TypeScript, **MVC architecture**, Mongoose (local MongoDB)
- **Frontend:** React + TypeScript + Vite + Tailwind CSS
- **Auth:** JWT in **httpOnly cookies** (access + refresh), bcrypt hashing, token blacklist on logout, rate limiting
- **AI:** Monthly report endpoint (OpenAI-compatible). Falls back to a deterministic rule-based report when no API key is set.

## Folder structure
```
spendwise/
├── backend/
│   └── src/
│       ├── config/        # env, db
│       ├── models/        # Mongoose models (User, Expense, Category, BlacklistedToken)
│       ├── controllers/   # Business logic (MVC "C")
│       ├── routes/        # Express routers (MVC "V" boundary)
│       ├── middlewares/   # auth, admin, validate, rate-limit, error
│       ├── services/      # ai.service.ts (gateway + fallback)
│       ├── validators/    # Zod schemas
│       ├── utils/         # jwt, hash, cookies, ApiError, asyncHandler
│       ├── app.ts         # express app factory
│       └── server.ts      # bootstrap + admin seeder
└── frontend/
    └── src/
        ├── api/           # axios with cookie credentials + refresh interceptor
        ├── components/    # Navbar, Layout, ExpenseForm, ExpenseList, Stat, ProtectedRoute
        ├── context/       # AuthContext
        ├── pages/         # Login, Register, Dashboard, Expenses, Reports, Admin
        ├── lib/           # formatters
        └── types/         # shared TS types
```

## Run locally

### 1) Backend
```bash
cd backend
cp .env.example .env       # then edit values
npm install
npm run dev                # http://localhost:5000
```
Make sure a local MongoDB is running at `mongodb://127.0.0.1:27017`.

On first boot the server auto-creates the admin user from `.env`:
```
# DEFAULT ADMIN (change in .env before exposing publicly)
email:    admin@spendwise.local
password: ChangeMe@123
```
(See the comment block in `backend/src/server.ts`.)

### 2) Frontend
```bash
cd frontend
npm install
npm run dev                # http://localhost:5173
```
Vite proxies `/api` to the backend, so cookies stay first-party.

## Features (v1)
| Feature | Admin | User |
|---|---|---|
| Register / Login (cookie-based) | ✅ | ✅ |
| Add / list / delete expenses | ✅ | ✅ |
| Monthly + last-month summary, by-category chart | ✅ | ✅ |
| **AI monthly report** (control suggestions + comparison) | ✅ | — |
| **User management** | ✅ | — |

## Security
- Passwords hashed with bcrypt (12 rounds)
- httpOnly, `sameSite=lax`, `secure` cookies in production
- Access token (15 min) + refresh token (7 d) with rotation on `/auth/refresh`
- Token **blacklist** (MongoDB TTL) on logout
- Global rate limiter + tighter limiters on `/auth/*` and `/ai/*`
- Helmet, CORS with credentials, Zod validation, structured error handler

## API quick reference
```
POST   /api/auth/register      { name, email, password }
POST   /api/auth/login         { email, password }
POST   /api/auth/logout
POST   /api/auth/refresh
GET    /api/auth/me

GET    /api/expenses?from&to&category&page&limit
POST   /api/expenses           { amount, category, note?, date? }
GET    /api/expenses/:id
PATCH  /api/expenses/:id
DELETE /api/expenses/:id
GET    /api/expenses/summary

GET    /api/categories
POST   /api/categories         { name, color? }
DELETE /api/categories/:id

GET    /api/users              (admin)
GET    /api/ai/report/monthly  (admin)
```

## Enabling real AI
Set in `backend/.env`:
```
AI_API_KEY=sk-...
AI_BASE_URL=https://api.openai.com/v1
AI_MODEL=gpt-4o-mini
```
Without a key, `/api/ai/report/monthly` returns a deterministic report based on
your real spending so the UI never breaks.
