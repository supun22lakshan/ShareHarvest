# ShareHarvest Deployment Readiness Checklist

This checklist is for the `feature/user-authentication` branch. It does not authorize merging to `main`, changing production environment variables, or deploying the live application.

## Hosting configuration

### MongoDB Atlas
- [ ] Confirm the intended production database and take a verified backup before any data migration.
- [ ] Rotate any database credential that may previously have been exposed, then update the Render secret privately.
- [ ] Restrict database network access to the hosting provider's documented outbound IPs where practical. If a broad network rule is temporarily unavoidable, document the risk.
- [ ] Confirm the database user has only the permissions required by this application.

### Render API service
- Root directory: `backend`
- Build command: `npm ci`
- Start command: `npm start`
- Required environment variables:
  - `MONGO_URI`: private MongoDB connection string
  - `JWT_SECRET`: private random value with at least 32 characters
  - `CLIENT_URL`: exact frontend origin for this service (production URL on the production service; stable preview URL on the staging service)
  - `ALLOWED_ORIGINS`: optional comma-separated additional preview origins
  - `NODE_ENV`: `production`
- [ ] Verify the service starts only after MongoDB connects and the rate-limit TTL index is ensured.
- [ ] Verify `/api/health` returns a successful response after deployment.

### Vercel frontend
- Root directory: `frontend`
- Framework: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Vercel config: `frontend/vercel.js` (selects the backend using `VERCEL_ENV`)
- [ ] Confirm Vercel's **Automatically expose System Environment Variables** option is enabled so `VERCEL_ENV` is available.
- [ ] Confirm Preview deployments route to the staging Render API and Production deployments route to the production Render API.
- [ ] Confirm the staging Render service allows the stable Vercel preview origin through `CLIENT_URL` or `ALLOWED_ORIGINS`.
- [ ] Confirm the SPA fallback rewrite is active after deployment.
- [ ] Confirm Render's `CLIENT_URL` exactly matches the deployed frontend origin.

## Current application checks

- [x] Role-based Provider and Recipient registration.
- [x] Login, signed access tokens, and authenticated `/auth/me` endpoint.
- [x] Provider ownership checks for create, edit, and delete donation actions.
- [x] Recipient-only reservation and Provider-only collection transitions.
- [x] Public donation responses omit provider contact details and internal ownership IDs.
- [x] Login rate limit: 10 attempts per IP per 15 minutes.
- [x] Registration rate limit: 5 attempts per IP per hour.
- [x] MongoDB-backed shared rate-limit counters and TTL index creation at startup.
- [x] CI backend and frontend tests, JavaScript/config syntax checks, moderate-and-higher dependency audits, and frontend production build.
- [x] HttpOnly session cookie, Secure flag in production, SameSite=Lax, same-origin validation for state-changing browser requests, and Vercel same-origin `/api` proxy.
- [ ] Provider identity/verification process (admin report moderation exists, but identity verification is not implemented).
- [x] Fraud reporting workflow: unique recipient accounts can report a provider once; three distinct reports trigger temporary suspension pending admin review; only an ADMIN account can confirm a permanent ban or restore/dismiss the provider.
- [x] Legacy donations without `providerId` remain visible but are clearly marked and cannot be reserved or reported until linked to a real provider account; this prevents orphaned reservations.
- [ ] Full ownership reconciliation/migration for legacy donations, with a verified backup and evidence-based provider mapping.
- [x] Sri Lanka local date-time inputs are converted to UTC, with automated timezone regression tests.
- [x] Reserved and collected donation records are protected from edits/deletion, with controller tests for ownership and status conditions.
- [ ] Full API integration tests against an isolated test database. Current controller unit tests cover the three-report threshold and duplicate-report rejection.
- [ ] Real-browser end-to-end checks on desktop and mobile.
- [ ] Manual verification of CORS, login/register, logout, role access, donation create/edit/delete, reservation, collection, contact privacy, and expiry behavior on a staging deployment.

## Required security actions before public launch

1. Rotate previously exposed database credentials and update them only in the hosting provider's private environment settings.
2. Generate a new production `JWT_SECRET`; do not reuse a value from source control, examples, or chat.
3. Keep all real environment values out of GitHub and frontend build variables except the public API base URL.
4. Do not run the demo seed script against production data.
5. Do not migrate or delete legacy donations without a verified backup and an ownership decision.
6. Do not describe the application as fully production-ready until the unchecked security, moderation, migration, and end-to-end test items are completed.

## Administrator provisioning

- ADMIN is not available through public registration.
- Create the first administrator using the one-time `npm run admin:create` command from the backend directory with `MONGO_URI`, `ADMIN_EMAIL`, `ADMIN_NAME`, and `ADMIN_PASSWORD` supplied privately as temporary environment variables.
- Use a unique password of at least 14 characters. Do not place administrator credentials in source control, chat, deployment logs, or frontend environment variables. Remove temporary ADMIN_* values after provisioning.
- The administrator signs in through the normal login page and is redirected to `/admin/reports`.

## Release sequence

1. Finish the unchecked application and security work on this development branch.
2. Confirm the latest GitHub Actions run is green for the exact branch head.
3. Deploy a staging/preview environment using separate test data and secrets.
4. Complete API and browser acceptance tests.
5. Review the branch diff against `main`.
6. Obtain explicit approval before opening/merging the production pull request or deploying to the live Render/Vercel services.
