# API map

Base: `/api`

Core endpoints include authentication, clients, projects, project overview, activities, daily work updates, BOQ, measurements, floor castings, bills, payments, expenses, material stock/transactions, contracts, change orders, reports, suppliers, purchases, users, organization settings, global search and audit logs.

List responses use the standard envelope:

```json
{"success":true,"message":"Success","data":[],"meta":{"page":1,"limit":20,"total":100}}
```

Errors use:

```json
{"success":false,"message":"Validation failed","errors":[]}
```

Authorization is always enforced on the API. Frontend route visibility is not treated as a security boundary.
