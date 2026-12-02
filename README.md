# ShareHarvest

<p align="center">
  <strong>Share Surplus. Reduce Waste.</strong><br />
  A full-stack platform for sharing surplus food with local communities.
</p>

<p align="center">
  <a href="https://share-harvest.vercel.app/"><strong>Live Demo</strong></a>
  ·
  <a href="https://github.com/supun22lakshan/ShareHarvest"><strong>Source Code</strong></a>
</p>

## Overview

ShareHarvest is a full-stack MERN web application that connects food providers—such as restaurants, bakeries, cafes, hotels, supermarkets, and event organisers—with recipients including charities, community organisations, volunteers, and individuals. Providers can publish surplus-food listings, while recipients can discover and reserve available donations for pickup.

The project focuses on making surplus food easier to discover and redistribute through a responsive interface, authenticated user accounts, and a structured donation lifecycle.

**Project links**
- Live application: https://share-harvest.vercel.app/
- GitHub repository: https://github.com/supun22lakshan/ShareHarvest

## Core Features

### Donation discovery and management
- Responsive landing page with community-impact statistics.
- Create and edit donation listings with frontend and backend validation.
- Search listings by keyword and filter by category, location, and status.
- Provider dashboard with listing summaries and management actions.
- Donation lifecycle: `AVAILABLE → RESERVED → COLLECTED`.
- Automatic detection of expired pickup windows.

### Authentication and access control
- Separate provider and recipient registration flows.
- Password hashing and signed session tokens.
- Protected API operations and ownership checks.
- Providers can manage only their own listings.
- Provider contact information is excluded from public listing responses.
- HttpOnly session cookies with production Secure settings and SameSite=Lax.
- Origin checks for state-changing browser requests and a same-origin Vercel API proxy.

### Reporting and moderation
- Recipient accounts can submit provider safety reports.
- Three distinct reports trigger temporary suspension pending administrator review.
- Permanent bans require an administrator decision.
- Administrative accounts are provisioned privately rather than through public registration.

## Technology Stack

| Area | Technologies |
| --- | --- |
| Frontend | React 18, Vite, React Router DOM, Axios, CSS |
| Backend | Node.js, Express.js, Mongoose |
| Database | MongoDB, MongoDB Atlas |
| Authentication & Security | Password hashing, signed tokens, HttpOnly cookies, role-based authorization |
| Deployment | Vercel (frontend), Render (backend) |
| Development & Quality | Git, GitHub Actions, npm |

## Application Architecture

The application is organised into two main parts:

- **Frontend (`frontend/`)** — React single-page application containing pages, reusable components, API services, styles, and utilities.
- **Backend (`backend/`)** — Express REST API containing routes, controllers, middleware, database models, configuration, and seed utilities.
- **Database** — MongoDB stores user accounts and donation records.

The deployed frontend communicates with the backend through the configured API proxy. MongoDB Atlas provides the hosted database.

## Repository Structure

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
│   ├── vercel.ts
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

## Run Locally

### Prerequisites
- Node.js 22 or later
- npm
- A MongoDB database (local or MongoDB Atlas)

### 1. Configure and run the backend

```bash
cd backend
npm ci
```

Create `backend/.env` using `backend/.env.example` as a reference:

```env
PORT=5001
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/shareharvest_db?retryWrites=true&w=majority
CLIENT_URL=http://localhost:5173
JWT_SECRET=replace-with-a-random-secret-of-at-least-32-characters
```

Start the backend:

```bash
npm run dev
```

### 2. Configure and run the frontend

Open another terminal:

```bash
cd frontend
npm ci
```

Create `frontend/.env` using `frontend/.env.example` as a reference:

```env
VITE_API_URL=http://localhost:5001/api
```

Start the frontend:

```bash
npm run dev
```

Open http://localhost:5173 in your browser.

### Optional: Seed development data

For a development database only, set `SEED_DEMO_DATA=true` in the backend environment and run:

```bash
npm run seed
```

The seed script creates fictional sample listings only when the target donations collection is empty. It refuses to run in production or overwrite existing records.

## Deployment

The current hosted application uses:
- **Frontend:** Vercel — https://share-harvest.vercel.app/
- **Backend:** Render — https://shareharvest-891e.onrender.com
- **Database:** MongoDB Atlas

The frontend is configured to proxy API requests to the appropriate backend environment. For a fresh deployment, configure the frontend root directory as `frontend` and the backend root directory as `backend`, then add the required environment variables in the hosting dashboards.

### Important deployment configuration
- Backend build command: `npm ci`
- Backend start command: `npm start`
- Frontend build command: `npm run build`
- Frontend output directory: `dist`
- Keep database connection strings and signing secrets in private hosting environment variables. Never commit real credentials.

## Testing and Quality Checks

The GitHub Actions workflow checks backend and frontend unit tests, JavaScript and Vercel configuration syntax, dependency audits, and the frontend production build.

The existing tests cover password/token utilities, rate limiting, session security, report moderation, reservation-safe donation edits/deletes, and Sri Lankan date-time conversion.

**Testing scope:** automated checks do not replace complete real-browser, API integration, and end-to-end acceptance testing. Treat the live site as a deployed project demonstration, not as a claim that every production-readiness review has been completed.

## Security Considerations

- Keep `MONGO_URI` and `JWT_SECRET` private.
- Use least-privilege database credentials and restrict database network access where the hosting setup allows it.
- Authentication uses HttpOnly cookies; production cookies use the Secure flag and SameSite=Lax.
- State-changing browser requests are checked against configured origins.
- Login and registration attempts are rate-limited.
- Public registration does not create administrator accounts; admin provisioning is a private operational task.
- Provider identity verification is not implemented, so provider registration should not be interpreted as verified identity.

## Future Improvements

- Complete broader browser-based and end-to-end testing.
- Review operational monitoring, backup/restore procedures, and moderation workflows.
- Consider provider identity verification and further accessibility improvements.

---

**ShareHarvest** — Share surplus food, reduce waste, and support communities.
