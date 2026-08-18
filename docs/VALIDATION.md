# Validation report — v2

Validation performed in the generation sandbox after the login/account recovery, CRUD, project multi-role and ERP module upgrades:

- **130 TypeScript/TSX source files** parsed with the TypeScript compiler API: **0 syntax errors**.
- Root/API/Web/Shared JSON package and TypeScript manifests parsed successfully.
- Shared deterministic calculation package compiled successfully with TypeScript 5.8.3 available in the sandbox.
- Financial/inventory smoke checks passed for:
  - RA previous + current quantity and current amount
  - approved BOQ quantity cap
  - advance recovery cap
  - net payable calculation
  - inventory closing balance
- Login diagnostics now explicitly distinguish API availability, MongoDB connection and missing seed admin.
- Global search is server-scoped to projects authorized for the current account.
- Project-specific authorization supports multiple roles per user per project.
- Approved/financial deletion paths use archive/reversal patterns where destructive CRUD would break audit history.

## Environment limitation

A dependency-resolved full application build/test could not be executed in this sandbox because package installation/network access was unavailable during generation. Therefore this report does **not** claim that `npm install && npm run build` ran here.

After extraction in your target environment run:

```bash
npm install
npm run doctor
npm run typecheck
npm test
npm run build
```

Then configure MongoDB, SMTP/object storage as required and run the seed only in a development/test database.
