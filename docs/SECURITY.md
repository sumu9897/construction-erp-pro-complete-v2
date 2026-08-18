# Security model

- Access tokens are short-lived JWTs; refresh tokens are HTTP-only cookies and rotated on refresh.
- Passwords are bcrypt-hashed. Password hashes and refresh-token hashes are excluded from API output.
- Backend authorization combines role permissions with project scope. ID-based approval/update actions re-check the entity's project before mutation.
- Financial calculations are recomputed server-side. Previous RA quantities are derived from approved historical bills rather than trusted from the browser.
- Approved bill quantity cannot exceed BOQ quantity plus approved variation.
- Advance recovery is capped against the remaining project advance and is atomically condition-checked during approval.
- Material issues/waste/transfers cannot exceed calculated warehouse balance.
- Financial/history entities expose soft-delete or append/reversal patterns instead of destructive production flows.
- Important writes create audit records; no normal audit update/delete routes are exposed.
- Helmet, CORS, rate limiting, Zod validation and centralized errors are included.

Before production: set strong secrets, HTTPS, managed MongoDB backups, Cloudinary/object-storage allowlists, malware/file scanning, CSP tuning, secret rotation, observability and organization-specific approval matrices.
