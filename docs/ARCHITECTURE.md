# Architecture

## Boundaries

`apps/web` owns presentation, routing, forms and cached server state. `apps/api` owns authorization, validation, business rules and persistence. `packages/shared` owns deterministic calculations and shared enums/types that must behave identically on client and server.

## Historical integrity

Important construction/financial records use soft deletion and audit entries. Daily work updates and stock transactions are append-oriented. Approved values should be reversed or superseded rather than silently rewritten.

## Scale

Large list endpoints are paginated server-side. Projects, clients, activities, bills and transaction collections use selective indexes. Dashboard totals use aggregation pipelines instead of loading complete collections. Project authorization is checked server-side for scoped routes.

## Financial safety

Billing, advance recovery, retention and stock balance calculations are deterministic utilities. Controllers never trust a client-submitted net payable or inventory balance as authoritative.
