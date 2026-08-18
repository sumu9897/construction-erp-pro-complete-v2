# Implementation status — v2

## Production-oriented core implemented

### Identity and access
- JWT access + rotating refresh tokens
- Password hashing
- Failed-login lockout
- Forgot/reset/change password
- Optional SMTP reset email
- Admin password reset
- Organization RBAC
- Project-level access
- Multiple roles per user per project
- Optional explicit project permissions

### Project operations
- Client and project CRUD/archive
- Project team assignments
- Contracts + change orders
- Activity schedule + dependencies
- Gantt-style view
- Daily work updates + approval
- BOQ
- Measurement Book + approval
- Floor casting + approval
- Progress recomputation
- Project/client workspaces

### Finance
- RA/running bills
- Backend-derived previous quantities
- BOQ/variation quantity limits
- Deterministic totals
- Advance recovery cap
- Retention
- Payments and invoice reconciliation
- Expenses
- Project P&L
- Draft/approval/reversal/archive lifecycle
- Subcontractor billing

### Supply chain and people
- Materials
- Warehouses
- Immutable stock transactions + reversal
- Suppliers
- Purchases
- Employees
- Labor entries
- Subcontractors

### Governance
- Audit logs
- Notifications
- Document metadata registry
- Authorized global search
- Server-side pagination/indexed collections
- Numbering service
- 25-client / 100-project realistic seed data

## External adapters requiring deployment credentials

These are intentionally not simulated with fake provider responses:

- actual binary object upload to Cloudinary/S3
- production SMTP credentials
- organization-specific branded PDF/Excel templates
- SMS/push notification provider
- e-signatures
- offline sync/PWA conflict resolution
- organization-specific double-entry accounting/tax integration

The code keeps boundaries for those integrations so they can be added without rewriting core project/finance logic.
