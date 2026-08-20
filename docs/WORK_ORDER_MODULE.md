# Work Order / Quotation Builder

This module converts the reusable Bengali work-order/quotation template into an ERP workflow.

## Added
- Global sidebar menu: **Work Orders** (`/work-orders`)
- Project tab: **Work Orders** (`/projects/:id/work-orders`)
- Bengali data-entry form with live A4 preview
- Project auto-fill for project name and location/address
- Dynamic work-item rows (description, rate, unit)
- Eight standard condition fields plus additional conditions
- Dynamic payment schedule rows
- Special note and both signature blocks
- Draft / Issued / Cancelled status
- Save, update, duplicate, archive
- Browser Print / Save as PDF
- MongoDB persistence and audit logging
- Work-order numbering: `WO-YYYY-0001`

## API
- `GET /api/work-orders`
- `POST /api/projects/:projectId/work-orders`
- `PATCH /api/work-orders/:id`
- `DELETE /api/work-orders/:id`

The module reuses existing `document:*` permissions so no role migration is required.
