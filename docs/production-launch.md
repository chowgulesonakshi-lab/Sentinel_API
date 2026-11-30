# Production launch and operations

Sentinel runs as three separate components:

| Component | Provider | Configuration |
| --- | --- | --- |
| React/Vite frontend | Vercel | Root directory: `frontend` |
| Spring Boot API | Render | Docker Web Service; root directory: `backend` |
| PostgreSQL | Neon | Pooled application connection; direct connection for Flyway and backup utilities |

Production URLs:
- Frontend: https://sentinel-api-iota-mauve.vercel.app
- Backend: https://sentinel-api-aawq.onrender.com
- Health endpoint: `/actuator/health`

Never commit database credentials, JWT signing secrets, or webhook secrets. Vite `VITE_*` variables are public browser configuration.

## 1. Continuous integration

GitHub Actions validates changes on pushes and pull requests:
- **Backend CI** runs Java 21 Gradle tests and builds the backend Docker image.
- **Frontend CI** installs the exact lockfile with `npm ci` and runs the Vite production build.

A green CI run proves those automated checks passed. It does not prove database recovery or every production integration.

## 2. Render backend

The Render Web Service builds from the Dockerfile in `backend/`. Configure secrets in Render's Environment settings:

| Variable | Purpose |
| --- | --- |
| `PORT` | Injected by Render; the app must bind to it |
| `DB_URL` | Neon pooled JDBC URL with SSL enabled |
| `DB_USERNAME`, `DB_PASSWORD` | Neon application role credentials |
| `FLYWAY_DB_URL` | Neon direct/unpooled JDBC URL for migrations |
| `FLYWAY_DB_USERNAME`, `FLYWAY_DB_PASSWORD` | Migration credentials |
| `JWT_SECRET` | Long, randomly generated signing secret |
| `CORS_ALLOWED_ORIGINS` | Exact Vercel production origin |
| `DB_POOL_MAX_SIZE`, `DB_POOL_MIN_IDLE` | Hikari pool sizing |

Render's free instance may spin down after inactivity. The first request can take longer while it wakes; this is a hosting-plan limitation.

## 3. Vercel frontend

Set the Vercel project root directory to `frontend` and configure this Production environment variable:

```text
VITE_API_BASE_URL=https://sentinel-api-aawq.onrender.com
```

Redeploy after changing it. Never place private credentials in a `VITE_*` variable.

## 4. Production verification

After deployment, verify:
1. `GET /actuator/health` reports `UP`.
2. Login succeeds and protected endpoints reject unauthenticated requests.
3. Project, service, and endpoint operations are scoped to the owning account.
4. A manual endpoint check records a metric.
5. Scheduled checks continue when the developer's laptop is offline.
6. Alerts and incidents can be created, updated, and resolved.
7. Dashboard and metrics views receive live SSE updates.
8. CORS allows the production Vercel origin and rejects unapproved origins.

Use a test account and non-sensitive data. Inspect browser Network tools for API errors and CORS failures.

## 5. Operational readiness

- [ ] Backend CI and Frontend CI are green on the current `main` commit.
- [ ] Render and Vercel deploy from the intended production branch.
- [ ] Render variables and Vercel `VITE_API_BASE_URL` are correct.
- [ ] A Neon logical backup exists outside this repository.
- [ ] A restore has been rehearsed against a separate recovery target.
- [ ] Recovery procedure and responsible operator are documented.
- [ ] Production smoke checks have been repeated after the latest deployment.

Do not mark backup/recovery as proven until a restore has completed successfully.