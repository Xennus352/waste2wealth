# Waste2Wealth

A Next.js application with MongoDB authentication, community posts and comments, a marketplace, point transfers, orders, and an optional AI assistant.

## Local setup

Requires Node.js 24, npm, Docker, and Docker Compose.

1. Copy `.env.example` to `.env`. Generate separate MongoDB root, application, and JWT secrets with `openssl rand -hex 32`. Replace every placeholder, including the application password in `MONGODB_URI`.
2. Run `npm ci`.
3. Run `bash scripts/setup-db.sh`. This creates the `waste2wealth` MongoDB container, initializes replica set `rs0`, and creates a database user limited to the application database.
4. Run `npm run dev`, or `npm run build` followed by `HOSTNAME=127.0.0.1 npm start` for the production server.

The host MongoDB endpoint is `127.0.0.1:27019`. The MongoDB image is pinned to the requested digest:

```text
mongo@sha256:41e8195b2791692695e1dc9bd21cd51d0a3af05fff8ace9304a5c1acf94f1ae1
```

`.env.local` overrides `.env` for host-run Next.js commands. Docker Compose reads `.env`; keep both consistent or use only `.env`. Neither file belongs in git. Existing MongoDB passwords do not change when initialization environment variables change; rotate the database users explicitly.

## Keep the native production server running

After a successful build, `node scripts/install-service.mjs` installs and enables a systemd user service on Linux. It binds to `127.0.0.1:3000`, restarts after failure, and starts with the user's session. On this machine, user lingering is disabled, so it is not a boot service that runs independently of login.

```bash
systemctl --user status waste2wealth.service
systemctl --user restart waste2wealth.service
journalctl --user -u waste2wealth.service
```

After changing application code, rebuild and restart the service. The installer records the current Node executable; rerun it after removing or moving that Node installation. Stop the native service before starting the app container on the same port. To remove automatic startup, run `systemctl --user disable --now waste2wealth.service`.

## Container deployment

Set `NEXT_PUBLIC_APP_URL` to the final HTTPS origin before building, then run:

```bash
bash scripts/setup-db.sh
docker compose up -d --build app
docker compose ps
```

The application image runs as a non-root user. Both the app and MongoDB bind only to loopback on the host. MongoDB data, its replica-set key, and application uploads use named Docker volumes. Never use `docker compose down -v` on a deployment whose data you need.

Install an HTTPS reverse proxy in front of port 3000. Adapt `deploy/nginx.conf.example` inside your HTTPS server block, and configure your domain and certificate. The proxy must overwrite `X-Real-IP`; authentication throttling assumes this header is trusted. The example also limits request bodies. Rebuild when changing the public application URL because Next.js can embed public environment values during the build.

`GET /api/health` returns 200 when the database and required indexes are available, otherwise 503. Compose checks this endpoint and restarts exited containers; external monitoring should alert on unhealthy containers.

This setup has one MongoDB replica member to support atomic transactions. It does not provide database high availability; use a multi-member replica set on separate hosts when availability requires it. See [MongoDB transaction requirements](https://www.mongodb.com/docs/manual/core/transactions/) and [Next.js self-hosting guidance](https://nextjs.org/docs/app/guides/self-hosting).

## Configuration

- `MONGODB_URI`, `MONGODB_DB`: connection and database. Compose overrides the URI to address the MongoDB service internally.
- `JWT_SECRET`: at least 32 random characters. Session cookies are HTTP-only and secure in production. Logout and password changes invalidate old sessions.
- `NEXT_PUBLIC_APP_URL`: application origin, including scheme. It is also used for reset links and write-origin checks.
- `UPLOAD_DIR`: persistent image directory. Runtime image requests use a route handler, so uploads remain available after a build. The default host directory is `data/uploads`; Compose uses a volume.
- `RESEND_API_KEY`, `EMAIL_FROM`: password recovery email. Use a verified sender domain. Without these settings, recovery reports that email is unavailable. No email delivery has been configured by this migration.
- `OPENROUTER_API_KEY`, `OPENROUTER_MODEL`: optional AI assistant. Without a key, the app displays a configuration message. Choose a model that supports images when using image input.

Store production credentials using your deployment's secret storage, and restrict access to local environment files. App users receive the existing 100-point signup balance. Review that reward policy before public launch if points have monetary value. Self-service point top-ups are disabled until payment verification exists; a payment screenshot is not proof of payment.

All active Supabase adapters and packages have been removed. This migration creates MongoDB accounts and data; it has not imported any existing Supabase users, passwords, or records.

## Verification

```bash
npm run typecheck
npm run lint
npm run build
npm audit
```

The lint configuration reports legacy UI typing and synchronous-effect patterns as warnings; correctness rules, including hook placement, remain errors. Existing image-optimization and dependency warnings are advisory.

To run the integration suite against a local production server:

```bash
HOSTNAME=127.0.0.1 PORT=3100 npm start
```

In another terminal:

```bash
npm run test:integration
```

The suite uses the configured database, creates uniquely named disposable accounts, posts, products, and orders, then removes its own records and uploaded files. It checks authentication, session revocation, reset-token reuse, privacy, uploads, authorization, order idempotency, concurrent stock purchases, refunds, seller credits, transfers, and throttling. Test throttle counters expire within 15 minutes. It refuses non-local server URLs. Set `W2W_TEST_BASE_URL` when using a different local port.

## Backups and recovery

Run `bash scripts/backup-db.sh` to create a compressed MongoDB archive under the ignored, private `backups` directory. Copy archives and uploaded files to protected off-host storage. Automate backups through your operations platform and test restores regularly; this repository does not install a schedule.

Restore an archive into an isolated database first. The following command uses credentials already present inside the MongoDB container:

```bash
docker compose exec -T mongo sh -c 'mongorestore --host localhost --username "$MONGO_INITDB_ROOT_USERNAME" --password "$MONGO_INITDB_ROOT_PASSWORD" --authenticationDatabase admin --archive --gzip --nsFrom "waste2wealth.*" --nsTo "waste2wealth_restore.*"' < backups/YOUR_ARCHIVE.archive.gz
```

To rehearse a restore automatically, run `node scripts/verify-backup.mjs backups/YOUR_ARCHIVE.archive.gz`. It creates a unique temporary database, compares collection counts with the current source, and removes only that temporary database. Run while application writes are paused so count comparisons reflect the same snapshot.

Validate record counts and application behavior before switching a deployment to restored data. Upload storage must be restored separately. Never overwrite or drop a live database as part of a restore rehearsal.

## Launch status

The local build and integration checks are recorded in `VERIFICATION.md`. A public deployment still needs a target server/domain, HTTPS, email credentials if password recovery is required, backup operations, and a reachable Node base-image registry. The project has not been published to the internet.

## Administration, demo data, and scrolling

The `/admin` area includes suspension/restoration of ordinary member accounts (with session revocation), member-profile links, and content thumbnails. Administrator accounts cannot be suspended from these controls. The `/admin` area checks the current account's database role on the server. It provides member lookup, audited point adjustments, content hiding/restoration, order confirmation/cancellation, transaction inspection, and audit history. Point adjustments require a reason and an idempotency key. Hiding a product prevents new purchases; hiding a post also blocks its direct page. New registrations always receive the `user` role.

Grant access only to an existing account designated by the project owner:

```bash
npm run admin:grant -- account@example.com
```

The project owner's designated account, `captain@gmail.com`, has been granted access in the configured local database. Refresh the app to see the Admin navigation item. Deployment databases require their own explicitly authorized provisioning.

Generate the Burmese demonstration dataset:

```bash
npm run seed:burmese
```

This inserts 50 users/profiles, 50 products, 50 posts, 50 orders, and 50 transaction records. It uses deterministic IDs and insert-only upserts, followed by the scoped `refresh-community` migration. The migration backs up seeded records before presentation changes and safely redistributes pending preview purchases while preserving balances and genuine activity. Processed orders and real records are not reassigned. Everything is marked `is_demo` and `seed_batch`. Products are fictional preview listings with topic-matched reference photographs. Fifty distinct optimized local WebP images in `public/community` cover the individual records; `/credits` lists the source author and license of every image. Names and post content do not contain numbered sample prefixes. Posts, listings, purchases, and transactions are distributed across 50 distinct Burmese preview members. `demo@waste2wealth.example` is one of those accounts; its profile and history show only its own activity. Generated demo login credentials are stored privately in the ignored `data/demo-access.json` file. Never commit that file. Other demo member passwords are randomly generated and not exposed.

Real accounts can purchase seeded catalog items through the Buy flow. Demo accounts cannot purchase real-member products, and transfers between real and demo accounts remain blocked. Admins can inspect the dataset with **Demo records only**. Real account history is not populated with fabricated transactions.

Marketplace, community/profile posts, order lists, transaction history, and admin records request bounded pages from the server and load the next page when the end comes into view. A Load more / Try again button remains available; the list stops when there are no more records. Search and material filters run on the server before pagination.

Settings includes current/new/confirmation password fields; changing the password revokes older sessions. Animation preferences are saved on the device. Looping accents have pause controls, and the device's reduced-motion preference disables motion.

With the production server running locally, run the additional authorization and pagination checks:

```bash
npm run test:admin
```

To verify the seeded demo account and traverse every paginated demo record without printing its password, run `npm run test:demo` against the local server after seeding.

The local application runs at **http://localhost:3000**. Use `npm run dev` for development or `npm run build -- --webpack` followed by `npm start` for the production build. Both default to port 3000; set container networking explicitly for deployments.

### Local Telegram point purchases

For localhost, run the app and Telegram long-polling worker in two terminals. The worker forwards bot messages and approval buttons to the local app; Telegram webhooks cannot reach localhost.

```bash
npm run dev
```

```bash
npm run telegram:dev
```

Set `TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET`, and `TELEGRAM_ADMIN_CHAT_ID` in the local environment. The admin can update the visible KBZPay/Wave Pay instructions by messaging the bot with `/setpay KBZPay: 09xxxxxxxx` and a second line such as `Wave Pay: 09xxxxxxxx`. For a public deployment, configure the same server variables and run `npm run telegram:webhook set https://your-public-domain` instead of the local polling worker.

New community posts require text and at least one uploaded photo (up to two). New marketplace listings also require an uploaded product photo. Seeded reference pictures are confined to the existing preview dataset; genuine members supply their own photos.

Refresh the existing preview presentation without recreating accounts using `npm run refresh:community`. A private snapshot is stored under the ignored `backups/` directory before changes. To redownload the reference assets and refresh the attribution manifest, use `npm run images:community`.

### Admin CRUD and catalog uniqueness

The admin dashboard now has Create, Edit, Delete, Restore, and Include deleted records controls for members, products, posts, comments, notifications, orders, and application settings. Member passwords are accepted only when creating an account and are never exposed in reads or audit logs. Product/post editors accept uploaded photos or an existing image URL. Authors and sellers of existing records cannot be silently reassigned.

Deletion is recoverable. Pending orders are canceled and refunded before archival; restoring their record does not place another order or charge the buyer again. Point records support audited creation and note editing; deleting a manual adjustment records its compensating reversal exactly once. Purchase/transfer records use their order lifecycle or a separate balancing adjustment instead of rewriting financial history. Audit entries remain immutable.

Application switches for registration, community posting, and marketplace checkout take effect on the server. Deleting a switch restores the default enabled behavior.

Marketplace controls use the ordinary Buy action. Real accounts can check out the seeded preview catalog; generated preview balances still cannot purchase real-member listings or transfer to real members. Reference imagery and generated provenance remain documented in the preview notice and image credits.

The catalog refresh now gives all 50 seeded listings distinct titles, descriptions, and image files. Seed and refresh commands apply this final diversity migration automatically; `npm run diversify:community` reapplies just that step with a private backup and without changing stock, owners, orders, or balances. `npm run test:crud` covers the admin lifecycle and balancing behaviors.
# Waste2Wealth-Product
