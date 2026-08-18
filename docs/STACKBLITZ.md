# StackBlitz / browser IDE setup and login fix

The ERP contains two processes: Vite frontend (`5173`) and Express API (`5000`). The API requires MongoDB.

## Why the old login screen failed

The old message did not distinguish the root cause. The new login page calls `/api/auth/status` and shows one of these states:

### API unreachable

`npm run dev` did not start the API, or the frontend is pointing to the wrong API URL.

- Default same-workspace setup: leave `VITE_API_URL` empty; Vite proxies `/api` to `http://localhost:5000`.
- Separate API hosting: set `apps/web/.env`:

```env
VITE_API_URL=https://your-api-host.example.com/api
```

Restart Vite after changing environment variables.

### API online but MongoDB disconnected

This is a common StackBlitz/WebContainer problem. The default local URI only works when MongoDB is actually running locally.

Create `apps/api/.env` and set a remotely reachable MongoDB URI:

```env
MONGODB_URI=mongodb+srv://USER:PASSWORD@YOUR-CLUSTER/construction_erp
```

Use a dedicated development database user and appropriate network access rules.

### Database connected but seed admin missing

Run:

```bash
npm run seed
```

Or, only in development, use **Repair / create demo admin** on the login page.

## Exact start sequence

```bash
npm install
cp .env.example apps/api/.env
# edit MONGODB_URI and JWT secrets
npm run doctor
npm run seed
npm run dev
```

Then open the Vite preview.

Demo admin:

```text
admin@abcconstruction.com
Admin@12345
```

## Diagnostic command

`npm run doctor` checks MongoDB connectivity and whether the seed admin exists. It does not print database credentials.

## Forgot / reset / change password

- `/forgot-password` — request a reset
- `/reset-password` — set a new password with a valid 30-minute token
- `/account/security` — authenticated password change
- User Management — admin password reset

In development `EXPOSE_DEV_RESET_TOKEN=true` can expose the one-time token directly for testing. In production disable it and configure SMTP.

## SMTP reset email

Set:

```env
APP_URL=https://your-preview-or-production-url
SMTP_HOST=...
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=...
SMTP_PASS=...
SMTP_FROM=Construction ERP <no-reply@example.com>
```
