# ShareHarvest

## Tagline

**Share Surplus. Reduce Waste.**

## Project Overview

ShareHarvest is a full-stack MERN web application that connects food providers (restaurants, bakeries, cafes, hotels, supermarkets, and event organisers) with recipients (charities, community organisations, volunteers, and individuals) who can discover and reserve surplus food for timely pickup.

## Key Features

- **Responsive Landing Page:** Clear overview of the surplus food workflow and live community impact statistics.
- **Live Impact Dashboard:** Real-time MongoDB aggregation showing available, reserved, and completed rescues.
- **Create & Edit Listings:** Full frontend and backend validation (Sri Lankan phone number validation, future pickup timestamps, quantity & category checks).
- **Search & Multi-Filter Discovery:** Instant keyword search alongside category, location, and status filtering.
- **Enforced Status Lifecycle:** Strict `AVAILABLE → RESERVED → COLLECTED` workflow with automatic pickup-expiration detection.
- **Provider Management Dashboard:** Summary metrics and quick actions to view listings, edit or delete available listings, and mark reserved donations as collected. Reserved and collected records are protected from edits/deletion.
- **Role-Based Authentication:** Provider and recipient registration, secure password hashing, signed sessions, and protected API actions.
- **Ownership & Privacy Controls:** Providers manage only their own listings; provider contact details are withheld from public listing responses.
- **Provider Safety Reports:** Recipient accounts can report a provider; three distinct reports trigger temporary suspension pending ADMIN review. Permanent bans require at least three reports and an administrator decision.
- **Secure Sessions:** HttpOnly cookies, production Secure flag, SameSite=Lax, origin checks for state-changing browser requests, and a same-origin Vercel API proxy.

## Technology Stack

- **Frontend:** React 18, Vite, React Router DOM, Axios, Custom Responsive CSS
- **Backend:** Node.js, Express, Mongoose, CORS, dotenv, Node.js crypto (password hashing and signed tokens)
- **Database:** MongoDB / MongoDB Atlas

## Project Structure

```text
ShareHarvest/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   └── utils/
│   ├── .env.example
│   ├── vercel.js
│   └── package.json
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── seed/
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── .gitignore
└── README.md
```

## Local Setup Instructions

**Prerequisites:** Node.js 22 or later and npm. The backend uses Node.js's built-in watch mode for local development.

### 1. Backend Setup

```bash
cd backend
npm ci
```

Create a `.env` file inside `backend/` (using `backend/.env.example` as a guide):

```env
PORT=5001
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/shareharvest_db?retryWrites=true&w=majority
CLIENT_URL=http://localhost:5173
JWT_SECRET=use-a-random-secret-at-least-32-characters-long
```

*(Optional, development databases only)* The seed script creates fictional sample listings only when the target donations collection is empty. It refuses to run in production or overwrite existing records. Set `SEED_DEMO_DATA=true` in your local backend environment before running:

```bash
npm run seed
```

Start the backend server:

```bash
npm run dev
```

### 2. Frontend Setup

Open a new terminal window:

```bash
cd frontend
npm ci
```

Create a `.env` file inside `frontend/` (using `frontend/.env.example` as a guide):

```env
VITE_API_URL=http://localhost:5001/api
```

Start the frontend development server:

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

## Security Notes

- Keep `MONGO_URI` and `JWT_SECRET` only in private environment settings; never commit real values.
- Authentication uses an HttpOnly, Secure-in-production, SameSite=Lax session cookie. State-changing browser requests are checked against configured origins, and Vercel proxies `/api` through the frontend origin so the cookie remains first-party. The UI stores only non-sensitive profile display data in local storage.
- Login attempts are limited to 10 per IP per 15-minute window, and registration attempts to 5 per IP per hour. Counters are stored in MongoDB so limits are shared across API instances.
- The API creates the rate-limit TTL index before accepting traffic. Keep MongoDB network access restricted to trusted sources where the hosting setup allows it.
- Provider accounts are currently self-selected at registration; identity verification is not implemented. Recipient reporting and ADMIN-only moderation are implemented: three distinct recipient accounts reporting the same provider trigger temporary suspension, while only an administrator can confirm a permanent ban or restore/dismiss the provider. ADMIN accounts cannot be created through public registration; provision them privately with `npm run admin:create` from the backend directory and temporary environment variables.
- Existing donation records without a `providerId` are legacy records. They remain visible, but cannot be reserved or reported until linked to a real provider account; this avoids orphaned reservations. They cannot be edited or deleted by newly registered providers. Do not assign them automatically to an arbitrary user; reconcile ownership with evidence and a verified backup before migration.
- The CI workflow checks backend and frontend unit tests, JavaScript/Vercel configuration syntax, moderate-and-higher dependency audits, and the frontend production build. Tests cover password/token utilities, rate limiting, session security, report moderation, reservation-safe donation edits/deletes, and Sri Lanka date-time conversion. Real-browser, full API integration, and end-to-end tests are still required before a public production launch.

## Deployment Guide (Render + Vercel)

### Step 1: Database (MongoDB Atlas)
1. Create a free M0 cluster in **MongoDB Atlas**.
2. Create a Database User under **Database Access** and copy the username & password.
3. Under **Network Access**, restrict access to the outbound IP addresses shown for your Render service where feasible. Avoid broad `0.0.0.0/0` access unless your hosting plan requires it and you have explicitly accepted the exposure; use a narrowly privileged database user.
4. Copy your Node.js connection string and include `/shareharvest_db` before the query parameters.

### Step 2: Backend Deployment (Render)
1. Connect the existing ShareHarvest GitHub repository to Render.
2. Create a new **Web Service** on [Render](https://render.com) connected to your repository.
3. Set **Root Directory** to `backend`.
4. Set **Build Command** to `npm ci` and **Start Command** to `npm start`.
5. Add Environment Variables:
   - `MONGO_URI` = your MongoDB Atlas connection string
   - `CLIENT_URL` = your exact Vercel frontend origin (update this once Vercel is deployed)
   - `JWT_SECRET` = a private, randomly generated secret of at least 32 characters. Never commit this value or share it publicly.
6. Deploy and verify `https://<your-render-service>.onrender.com/api/health`.

### Step 3: Frontend Deployment (Vercel)
1. Import the same GitHub repository into [Vercel](https://vercel.com).
2. Set **Root Directory** to `frontend` (Framework Preset: **Vite**).
3. Set **Build Command** to `npm run build` and **Output Directory** to `dist`.
4. Confirm Vercel's **Automatically expose System Environment Variables** option is enabled so `VERCEL_ENV` is available during configuration.
5. The `frontend/vercel.ts` configuration routes Preview deployments to the staging Render API and Production deployments to the production Render API. Unknown environments fail closed to staging.
6. Deploy, copy the production Vercel URL, and update `CLIENT_URL` in the production Render environment. Set the staging Render service's `CLIENT_URL` to the stable preview origin and add any additional preview origins to `ALLOWED_ORIGINS`.

 
### Step 4: Before enabling public traffic

1. Confirm the backend and frontend builds pass on the exact release commit.
2. Rotate any previously exposed database credential and generate a fresh production `JWT_SECRET`; update these only in private hosting settings.
3. Create an ADMIN account once using the backend `npm run admin:create` command with temporary private environment variables. Do not use public registration for admin provisioning.
4. Test reporting, temporary suspension, admin restore/dismiss, and admin-confirmed ban using dedicated staging accounts and test data.
5. Verify legacy donation ownership and back up the database before any migration.
6. Complete browser acceptance tests on desktop and mobile. Keep production unchanged until the release has been explicitly approved.
