# Construction ERP Pro — Complete Core v2

A modular Construction Management ERP built from the supplied A–Z specification. The application combines project operations, BOQ/measurement/progress, verified billing, payments/expenses, inventory, people/subcontractors, document control, RBAC, project-specific multi-role permissions and audit history.

## What changed in v2

### Login / account recovery

The old generic message `Login failed. Check the seeded account or API connection.` could represent three different problems. v2 checks and displays them separately:

1. **API unreachable** — Express is not running or `VITE_API_URL` / Vite proxy is wrong.
2. **API online, MongoDB disconnected** — `MONGODB_URI` is unavailable. This is the most common StackBlitz issue because `mongodb://127.0.0.1/...` only works when MongoDB is actually running in that environment.
3. **Database connected, seed admin missing** — run `npm run seed` or use the development-only **Repair / create demo admin** button.

Run the CLI diagnostic at any time:

```bash
npm run doctor
```

Password features now include:

- Forgot password screen
- 30-minute reset tokens stored only as hashes
- Reset password screen
- Optional SMTP reset email delivery
- Authenticated change-password screen
- Admin user password reset
- Failed-login lockout and refresh-token invalidation

### Multi-role project authorization

Each user has an organization role and can also hold **multiple roles per project**. Example: a user may be `Viewer` globally, but `Project Manager + Accountant` on Project A and `Site Engineer` on Project B. Backend authorization checks both the organization role and the project assignment; frontend visibility is never the security boundary.

### CRUD and financial lifecycle

Operational/master data has create/read/update/archive/deactivate flows. Approved/financial records deliberately do **not** use unsafe hard deletes:

- draft records can be edited/archived
- approved work/measurement/bill records become protected
- payments and stock movements use reversal/archive semantics
- material transaction history stays append-only
- every important mutation creates an audit log

This is safer than exposing literal hard-delete CRUD for financial records.

## Implemented modules

- Authentication, users, roles, project assignments and account security
- Organization settings and activity templates
- Clients and client workspace
- Projects, project team and project dashboard
- Contracts and change orders
- Activities and Gantt-style schedule
- Daily site work updates and approval
- BOQ
- Measurement Book / MB and approval
- Floor casting register and approval
- Labor entries
- Employees and subcontractors
- Subcontractor bills with draft/edit/approve/archive lifecycle
- Project materials and warehouses
- Immutable material transactions with reversal
- Suppliers and purchases
- Expenses
- RA / Running bills with deterministic backend verification
- Previous RA quantity derived from prior approved bills
- BOQ quantity/approved variation protection
- Advance and retention management
- Client payments with overpayment protection
- Project P&L
- Organization invoice/payment/expense registers
- Project and organization document registers
- Notifications
- Global project/bill/payment search scoped to authorized projects
- Reports and delayed-project reporting
- Immutable audit trail
- Configurable numbering foundation
- Realistic seed data: 25 clients + 100 projects

## Run locally

Requirements: Node.js 20+, npm and MongoDB 7+ (local Docker or managed MongoDB).

```bash
docker compose up -d
npm install
cp .env.example apps/api/.env
npm run doctor
npm run seed
npm run dev
```

Open `http://localhost:5173`.

Seed accounts use password `Admin@12345`:

- `admin@abcconstruction.com` — Super Admin
- `pm@abcconstruction.com` — project-specific Project Manager / multi-role demonstration
- `engineer@abcconstruction.com` — project-specific Site Engineer / Site Supervisor demonstration
- `accounts@abcconstruction.com` — Accountant

## StackBlitz

Use a remotely reachable MongoDB deployment (for example MongoDB Atlas). Do **not** leave `MONGODB_URI=mongodb://127.0.0.1:27017/...` unless MongoDB is actually running inside the browser environment.

After setting `apps/api/.env`:

```bash
npm install
npm run doctor
npm run seed
npm run dev
```

See `docs/STACKBLITZ.md` for detailed troubleshooting.

## Password reset email

Development can expose the reset token when `EXPOSE_DEV_RESET_TOKEN=true`. For real email delivery set SMTP variables in `apps/api/.env`:

```env
APP_URL=https://your-erp.example.com
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-user
SMTP_PASS=your-password
SMTP_FROM=Construction ERP <no-reply@example.com>
```

Never expose development reset tokens in production.

## Production boundary

The core ERP business logic and security model are implemented. External integrations still require real organization/provider configuration: object-storage credentials for binary files, SMTP credentials, production PDF/Excel branding/templates, backups/observability, and organization-specific accounting/tax rules. The project intentionally does not fake those external services.

Before deployment run:

```bash
npm run typecheck
npm test
npm run build
```

Then use HTTPS, managed MongoDB, strong rotated secrets, backups and least-privilege service credentials.
