# Waste2Wealth verification — 4 December 2026

Local MongoDB migration and production application startup are complete. Public deployment has not been performed.

## Running locally

- Application: http://localhost:3000
- Application process: enabled, running systemd user service `waste2wealth.service`; restarts after failure and starts with the user session. User lingering is disabled, so it does not run independently of login.
- MongoDB: healthy Docker container named `waste2wealth`, bound to `127.0.0.1:27019`.
- MongoDB image: exact requested digest `sha256:41e8195b2791692695e1dc9bd21cd51d0a3af05fff8ace9304a5c1acf94f1ae1`.
- Database authentication enabled; app uses a separate user with read/write access to the application database. A single-member replica set enables atomic transactions.
- Database, replica-set key, and container upload storage have persistent volumes. Native app uploads use `data/uploads`.

## Checks passed

- Production build and TypeScript checks.
- ESLint: no errors; 44 advisory warnings remain in existing UI code, mainly explicit `any`, effect synchronization, hook dependencies, and image optimization.
- npm dependency audit: zero reported vulnerabilities, including development dependencies.
- 52 integration checks against the production server. These cover signup/login, duplicate accounts, cookie flags, origin checks, profile privacy, denied point self-crediting, runtime image delivery, posts/comments/likes, order ownership, concurrent stock purchases, single refunds and seller credits, order retry keys, concurrent point transfers, current-password checks, one-use reset tokens, revoked sessions, logout, and login throttling.
- Seven page and HTTP-header checks, including public pages, protected-page redirection, no-cache health responses, and MIME protection.
- Database backup restored into a temporary database: all 11 collection record counts matched. The temporary restore database was removed.
- The managed application service is active and its database health endpoint returns `{"status":"ok"}`.

Disposable integration accounts, posts, products, orders, transactions, comments, likes, notifications, reset records, and uploaded images were removed after the tests. Temporary throttle counters expire within 15 minutes. A private backup remains under the project's ignored `backups` directory. No git commit or remote publish was made.

## Remaining launch requirements and limits

- Docker Hub rejected both app-image build and direct Node-image pull with HTTP 401. The application Dockerfile and Compose service are prepared, but the app image has not been built or tested. The native production server is running without that image.
- Public launch needs a hosting target, HTTPS domain/certificate, reverse proxy, monitoring, and off-host backups. The supplied proxy example overwrites the trusted client-IP header and limits upload request size.
- Password recovery email and AI provider credentials are absent. Their configured-provider behavior and actual email delivery/model responses could not be checked. Local reset-token handling was tested directly.
- No existing Supabase accounts or records were imported. MongoDB starts with its own accounts and data.
- Payment integration is absent. Self-service point top-ups are disabled; the existing 100-point signup reward should be reviewed before points have monetary value.
- The single MongoDB member does not provide high availability. This verification is not a full penetration test or a guarantee that no defects remain.

See README.md for setup, service management, deployment, backup, and restore commands.

### Community media and management follow-up

- Production webpack build and TypeScript pass; lint has zero errors (existing warnings remain).
- `npm run test:integration`: 52 checks pass.
- `npm run test:admin`: 49 checks pass, including required-image validation, moderation, idempotent point changes, ordinary-member suspension/restoration, revoked access, and protected administrator accounts.
- `npm run test:demo`: verifies 50 distinct Burmese authors/sellers/buyers, 50 illustrated posts and listings, 50 distributed transaction records, correct history ownership, and ten locally served image assets.
- `/api/health` returns HTTP 200 at `http://localhost:3000`.
- Browser visual verification remains unavailable because Chromium could not be downloaded. The source images were inspected directly; no browser or animation score is claimed.
