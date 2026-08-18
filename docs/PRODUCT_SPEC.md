# A-Z PROFESSIONAL CONSTRUCTION MANAGEMENT ERP

## Full-Stack Development Specification

Build a production-ready, scalable, modern **Construction Management ERP / Project Management / Billing / Accounting System** for a construction company.

The system must support:

- Multiple clients
- Corporate/company clients
- Individual/other clients
- 100+ construction projects
- Unlimited future projects
- Project-wise work schedules
- Daily work updates
- Floor casting tracking
- Construction activity timelines
- BOQ
- Measurement
- Progress tracking
- RA bills
- Client invoices
- Contractor bills
- Advance management
- Retention management
- Payments
- Expenses
- Materials
- Warehouse
- Purchase
- Suppliers
- Labor
- Subcontractors
- Project profitability
- Documents
- Reports
- Notifications
- Role-based access
- Project-based permissions
- Audit logs

The application must be scalable to support 1,000+ projects in the future without changing the core architecture.

---

# 1. TECHNOLOGY STACK

Use the following stack.

## Frontend

- React
- TypeScript
- Vite
- React Router
- Redux Toolkit
- RTK Query
- Tailwind CSS
- Shadcn/UI or a similar professional component library
- React Hook Form
- Zod
- Recharts
- TanStack Table
- date-fns
- Lucide React icons

## Backend

- Node.js
- Express.js
- TypeScript
- MongoDB
- Mongoose
- JWT Authentication
- bcrypt
- Zod validation
- Multer where necessary
- Cloudinary for image/document uploads
- PDF generation
- Excel export

## Database

MongoDB with proper indexes and references.

Do NOT put everything into one huge MongoDB document.

Use normalized collections with proper references.

---

# 2. SYSTEM ORGANIZATION

The application belongs to one main construction organization.

Example:

ABC Construction Ltd.

The organization can have:

- 15 corporate/company clients
- 10 individual/other clients
- 100+ projects

The system must NOT hard-code these numbers.

It must support unlimited clients and projects.

Hierarchy:

Organization
→ Clients
→ Projects
→ Contracts
→ BOQ
→ Work Activities
→ Measurements
→ Progress
→ Bills
→ Payments
→ Expenses
→ Materials
→ Reports

---

# 3. CLIENT TYPES

Support:

- Corporate
- Company
- Individual
- Government
- Developer
- Real Estate
- Other

Client fields:

- clientId
- clientCode
- clientType
- companyName
- contactPerson
- phone
- email
- address
- city
- country
- NID
- TIN
- BIN
- tradeLicense
- bankInformation
- notes
- status
- createdAt
- updatedAt

Generate automatic client codes:

CLI-0001
CLI-0002
CLI-0003

---

# 4. PROJECT MANAGEMENT

Every project must have a unique project ID.

Example:

PRJ-2026-0001
PRJ-2026-0002
...
PRJ-2026-0100

Project fields:

- projectId
- projectCode
- clientId
- projectName
- projectType
- location
- address
- projectManager
- siteEngineer
- siteSupervisor
- accountant
- startDate
- plannedEndDate
- actualEndDate
- contractValue
- status
- priority
- description
- notes
- documents
- createdAt
- updatedAt

Project status:

- Planning
- Not Started
- Running
- On Hold
- Delayed
- Completed
- Cancelled

---

# 5. PROJECT DASHBOARD

Every project must have its own dashboard.

Show:

- Project Name
- Client
- Location
- Contract Value
- Overall Progress
- Planned Progress
- Actual Progress
- Delay Days
- Total Billed
- Total Received
- Total Due
- Total Expense
- Estimated Cost
- Estimated Profit
- Advance Received
- Advance Recovered
- Advance Balance
- Retention Amount

Also show:

- Current Work Activity
- Upcoming Activities
- Delayed Activities
- Recent Daily Updates
- Recent Bills
- Recent Payments
- Recent Expenses
- Material Alerts

---

# 6. WORK ACTIVITY MANAGEMENT

This is one of the most important modules.

Each project must have construction activities.

Example activities:

1. কাজ শুরু
2. Site Preparation
3. Soil Filling / মাটি ভরাট
4. Excavation
5. Foundation
6. Column
7. Beam
8. Slab Preparation
9. Floor Casting
10. Brick Wall
11. Plaster
12. Electrical
13. Plumbing
14. Tiles
15. Doors & Windows
16. Painting
17. Exterior Work
18. Final Finishing
19. Cleaning
20. All Work Complete

Allow custom activities.

Do NOT hard-code the activity list.

Admin can create/edit/delete activity templates.

---

# 7. WORK ACTIVITY DATA

Each activity must contain:

- activityId
- projectId
- activityName
- category
- sequence
- plannedStartDate
- plannedEndDate
- actualStartDate
- actualEndDate
- status
- progressPercentage
- quantity
- completedQuantity
- unit
- responsiblePerson
- description
- remarks
- dependency
- attachments
- createdBy
- updatedBy
- createdAt
- updatedAt

Status:

- Not Started
- Planned
- In Progress
- Completed
- Delayed
- On Hold
- Cancelled

---

# 8. PLANNED VS ACTUAL DATE

Every activity must support both planned and actual dates.

Example:

Planned Start:
16-Aug-2026

Planned End:
16-Aug-2026

Actual Start:
18-Aug-2026

Actual End:
18-Aug-2026

System automatically calculates:

Delay Days = Actual Date - Planned Date

Show warning if delayed.

Example:

DELAYED BY 2 DAYS

---

# 9. DAILY WORK UPDATE

This is mandatory.

Users must be able to add daily work updates.

Daily update fields:

- updateId
- projectId
- activityId
- date
- description
- workDone
- quantityCompleted
- unit
- progressPercentage
- workersCount
- engineer
- supervisor
- weather
- remarks
- photos
- documents
- createdBy
- createdAt

Example:

Date:
18-Aug-2026

Activity:
Floor Casting

Work Done:
Floor casting completed.

Quantity:
1,250

Unit:
SFT

Workers:
18

Progress:
100%

Remarks:
Floor casting completed successfully.

Photos:
Allow multiple photos.

---

# 10. DAILY WORK TIMELINE

Every project must have a chronological timeline.

Example:

18-Aug-2026
→ Floor Casting Started

18-Aug-2026
→ Floor Casting Completed

19-Aug-2026
→ Brick Wall Started

20-Aug-2026
→ Brick Wall Progress 25%

21-Aug-2026
→ Brick Wall Progress 40%

The user must be able to filter timeline by:

- Date
- Activity
- User
- Status

---

# 11. GANTT-STYLE PROJECT TIMELINE

Create a Gantt-style view.

Example:

Site Preparation
01 Aug → 03 Aug

Foundation
04 Aug → 12 Aug

Floor Casting
13 Aug → 14 Aug

Brick Wall
15 Aug → 25 Aug

Plaster
26 Aug → 05 Sep

The system should visually show:

- Planned timeline
- Actual timeline
- Delayed activities
- Completed activities
- Current activities

---

# 12. ACTIVITY DEPENDENCY

Activities can depend on previous activities.

Example:

Foundation
↓
Floor Casting
↓
Brick Wall
↓
Plaster
↓
Painting
↓
Final Completion

Do not allow an activity to be marked completed if required dependency rules are violated.

Allow admin to configure dependency.

---

# 13. BOQ MODULE

Create BOQ for every project.

BOQ fields:

- boqId
- projectId
- itemCode
- description
- category
- unit
- quantity
- rate
- amount
- completedQuantity
- remainingQuantity

Formula:

amount = quantity × rate

remainingQuantity = quantity - completedQuantity

progress = completedQuantity / quantity × 100

BOQ categories:

- Civil
- Structural
- Electrical
- Plumbing
- Finishing
- HVAC
- Other

---

# 14. MEASUREMENT MODULE

Create Measurement Book / MB system.

Fields:

- measurementId
- projectId
- boqItemId
- date
- description
- length
- width
- height
- quantity
- unit
- location
- floor
- remarks
- measuredBy
- approvedBy
- status

Example:

Length = 50 ft
Width = 10 ft
Height = 10 ft

Quantity = 50 × 10 × 10

Allow different calculation formulas based on unit.

---

# 15. FLOOR CASTING MODULE

Floor casting must have detailed tracking.

Fields:

- projectId
- floorNumber
- castingDate
- plannedCastingDate
- actualCastingDate
- area
- concreteQuantity
- cementQuantity
- sandQuantity
- stoneQuantity
- rodQuantity
- manpower
- equipment
- supervisor
- engineer
- weather
- remarks
- photos
- approvalStatus

Support:

- Ground Floor
- 1st Floor
- 2nd Floor
- 3rd Floor
- ...
- Custom Floor

---

# 16. FLOOR-WISE TRACKING

Project should support floor-wise work.

Example:

Ground Floor:
Foundation
Column
Beam
Slab
Brick Wall
Plaster

1st Floor:
Column
Beam
Slab
Brick Wall
Plaster

2nd Floor:
Column
Beam
Slab
Brick Wall
Plaster

Show floor completion percentage.

Example:

Ground Floor: 100%
1st Floor: 85%
2nd Floor: 50%
3rd Floor: 20%

---

# 17. WORK PROGRESS

Calculate:

Activity Progress
Project Progress
Floor Progress
BOQ Progress

Overall project progress should be calculated intelligently from activities/BOQ, not manually entered only.

Show:

Planned Progress
Actual Progress
Variance

Example:

Planned = 70%
Actual = 62%

Variance = -8%

Show project as delayed.

---

# 18. BILLING MODULE

Support:

- Client Invoice
- RA Bill
- Running Bill
- Final Bill
- Contractor Bill
- Subcontractor Bill

Bill fields:

- invoiceNumber
- projectId
- clientId
- contractId
- billType
- billDate
- dueDate
- items
- subtotal
- VAT
- tax
- advanceRecovery
- retention
- discount
- otherDeduction
- netPayable
- status

---

# 19. RA BILL

RA Bill should use:

# Previous Quantity + Current Quantity

Total Quantity

Example:

BOQ Quantity = 10,000 SFT

Previous = 3,000 SFT
Current = 500 SFT
Total = 3,500 SFT

Rate = ৳100

Current bill amount = 500 × 100

---

# 20. ADVANCE MANAGEMENT

Support project-wise advance.

Fields:

- advanceId
- projectId
- clientId
- amount
- date
- paymentMethod
- reference
- recoveryPercentage
- recoveredAmount
- remainingAmount
- status

Example:

Contract Value = ৳1 Crore

Advance = 10%

Advance Received = ৳10 Lakh

Running Bill = ৳20 Lakh

Recovery = 10%

Advance Recovery = ৳2 Lakh

Remaining Advance = ৳8 Lakh

Automatically calculate all values.

---

# 21. RETENTION MANAGEMENT

Support retention.

Fields:

- retentionId
- projectId
- billId
- percentage
- amount
- releasedAmount
- remainingAmount
- releaseDate
- status

Example:

Bill = ৳10 Lakh

Retention = 5%

Retention = ৳50,000

---

# 22. PAYMENT MANAGEMENT

Track:

- Client payments
- Supplier payments
- Contractor payments
- Employee payments
- Expense payments

Payment fields:

- paymentId
- projectId
- clientId
- invoiceId
- amount
- paymentDate
- paymentMethod
- transactionReference
- bankAccount
- remarks
- receivedBy
- createdAt

Payment methods:

- Cash
- Bank
- Cheque
- Mobile Banking
- Other

---

# 23. EXPENSE MANAGEMENT

Every expense must be connected to a project.

Categories:

- Material
- Labor
- Transport
- Equipment
- Fuel
- Subcontractor
- Office
- Utility
- Other

Fields:

- expenseId
- projectId
- category
- amount
- date
- paymentMethod
- description
- vendor
- attachment
- createdBy
- approvedBy

---

# 24. MATERIAL MANAGEMENT

Support:

- Cement
- Rod
- Brick
- Sand
- Stone
- Paint
- Tiles
- Electrical materials
- Plumbing materials
- Custom materials

Track:

Opening Stock
Purchase
Receive
Issue
Return
Waste
Adjustment
Closing Stock

Formula:

Closing Stock =
Opening + Receive + Return - Issue - Waste ± Adjustment

---

# 25. WAREHOUSE MANAGEMENT

Support:

- Central Warehouse
- Project Warehouse

Example:

Central Warehouse
↓
Project 001
↓
Project 002
↓
Project 003

Material transfer must be recorded.

---

# 26. SUPPLIER MANAGEMENT

Supplier fields:

- supplierId
- supplierCode
- name
- company
- phone
- email
- address
- TIN
- BIN
- bankDetails
- status

Track:

- Total Purchase
- Total Paid
- Total Due

---

# 27. PURCHASE MODULE

Purchase fields:

- purchaseId
- supplierId
- projectId
- warehouseId
- date
- items
- subtotal
- VAT
- discount
- total
- paymentStatus
- invoiceDocument

---

# 28. SUBCONTRACTOR MANAGEMENT

Support subcontractors.

Fields:

- subcontractorId
- name
- company
- phone
- address
- contract
- project
- workType

Support subcontractor bills.

---

# 29. LABOR MANAGEMENT

Track:

- Employee
- Worker
- Contractor labor
- Daily attendance
- Daily wage
- Overtime
- Work assignment

Daily labor entry:

Date
Project
Activity
Worker Count
Regular Hours
Overtime
Rate
Total

---

# 30. PROFIT & LOSS

Calculate project profitability.

Revenue:
Contract Value / Billed Amount

Cost:
Material
Labor
Transport
Equipment
Subcontractor
Other Expenses

Profit:

Revenue - Total Cost

Show:

- Estimated Profit
- Actual Profit
- Profit Margin
- Cost Variance

---

# 31. DOCUMENT MANAGEMENT

Each project must have its own document structure.

Categories:

- Contract
- Work Order
- BOQ
- Drawing
- Measurement
- Invoice
- Payment Receipt
- Purchase
- Tax/VAT
- Photos
- Completion Certificate
- Other

Allow upload to Cloudinary or suitable object storage.

---

# 32. PHOTO MANAGEMENT

Daily work updates should support multiple photos.

Every photo should store:

- projectId
- activityId
- updateId
- date
- uploadedBy
- caption

Create a project photo gallery.

Allow filtering by date/activity/floor.

---

# 33. USER ROLES

Create:

Super Admin
Admin
Project Manager
Site Engineer
Site Supervisor
Accountant
Store Manager
Purchase Manager
HR
Viewer

Use RBAC.

---

# 34. PROJECT-LEVEL PERMISSION

Do not only use role permission.

Use:

Role + Project Access

Example:

Engineer Rahim:

PRJ-001
PRJ-002
PRJ-003

He cannot access PRJ-004.

Accountant can access all financial modules.

Site Engineer can update:

- Work
- Measurement
- Progress
- Photos

But cannot modify:

- Invoice
- Payment
- Accounting

---

# 35. APPROVAL WORKFLOW

Work update:

Site Engineer
↓
Project Manager
↓
Approved

Measurement:

Site Engineer
↓
Project Manager
↓
Approved
↓
Accounts

Bill:

Accounts
↓
Management
↓
Approved
↓
Invoice

Payment:

Accounts
↓
Authorized Person
↓
Paid

---

# 36. AUDIT LOG

Track every important action.

Example:

User:
Accountant

Action:
Updated Invoice

Invoice:
INV-2026-0055

Old Amount:
৳500,000

New Amount:
৳520,000

Date:
18-Aug-2026

IP/device information where appropriate.

Audit log must be immutable for normal users.

---

# 37. NOTIFICATIONS

Create notifications for:

- Bill due
- Payment overdue
- Project delayed
- Activity delayed
- Material low stock
- Contract ending
- Advance balance low
- Approval pending
- New work update
- New measurement
- New invoice
- Payment received

---

# 38. REPORTS

Create professional reports.

## Project Reports

- Project Summary
- Project Progress
- Activity Timeline
- Daily Work Report
- Floor-wise Progress
- BOQ Progress
- Measurement Report
- Material Consumption
- Expense Report
- Project Profit/Loss

## Financial Reports

- Invoice Report
- Payment Report
- Due Report
- Advance Report
- Retention Report
- Supplier Due
- Contractor Due
- Expense Report
- Profit/Loss

## Client Reports

- Client Project Summary
- Client Billing
- Client Payment
- Client Due
- Client Project Progress

---

# 39. EXPORT

Every important table must support:

- PDF
- Excel
- CSV
- Print

Invoice PDF must have professional A4 layout.

---

# 40. SEARCH

Global search should support:

- Client
- Project
- Invoice
- Bill
- Payment
- Supplier
- Employee
- Project Code

Example:

Search:
PRJ-2026-0045

Return all related information.

---

# 41. FILTERING

All large tables must support:

- Search
- Sort
- Pagination
- Date range
- Status
- Client
- Project
- User
- Category

Use server-side pagination for large datasets.

---

# 42. DASHBOARD

Main dashboard must contain:

Cards:

- Total Clients
- Total Projects
- Running Projects
- Completed Projects
- Delayed Projects
- Contract Value
- Total Billed
- Total Received
- Total Due
- Total Expenses
- Total Profit

Charts:

- Monthly Revenue
- Monthly Expense
- Project Progress
- Client-wise Revenue
- Project-wise Profit
- Payment Collection
- Expense Category
- Delayed Projects

---

# 43. PROJECT ALERTS

Project dashboard should automatically show:

RED:
Critical delay
Payment overdue
Stock unavailable
Budget exceeded

YELLOW:
Activity approaching deadline
Low stock
Payment due soon

GREEN:
Activity completed
Payment received
Project on schedule

---

# 44. PROJECT STATUS AUTOMATION

System should automatically calculate project status.

If no work started:
Not Started

If work is running:
Running

If actual progress < planned progress:
Delayed

If all required activities completed:
Completed

Allow manual override only for authorized users.

---

# 45. DATABASE INDEXING

Create indexes on:

- projectCode
- clientId
- projectId
- status
- startDate
- invoiceNumber
- invoiceDate
- paymentDate
- activityId
- activityDate
- createdAt

Use compound indexes where needed.

The application must remain performant with 1,000+ projects.

---

# 46. API STRUCTURE

Use REST API.

Example:

Authentication:

POST /api/auth/login
POST /api/auth/register
POST /api/auth/refresh

Clients:

GET /api/clients
POST /api/clients
GET /api/clients/\:id
PATCH /api/clients/\:id
DELETE /api/clients/\:id

Projects:

GET /api/projects
POST /api/projects
GET /api/projects/\:id
PATCH /api/projects/\:id
DELETE /api/projects/\:id

Activities:

GET /api/projects/\:projectId/activities
POST /api/projects/\:projectId/activities
PATCH /api/activities/\:id
DELETE /api/activities/\:id

Daily Updates:

GET /api/projects/\:projectId/work-updates
POST /api/projects/\:projectId/work-updates

BOQ:

GET /api/projects/\:projectId/boq
POST /api/projects/\:projectId/boq

Measurements:

GET /api/projects/\:projectId/measurements
POST /api/projects/\:projectId/measurements

Bills:

GET /api/projects/\:projectId/bills
POST /api/projects/\:projectId/bills

Payments:

GET /api/projects/\:projectId/payments
POST /api/projects/\:projectId/payments

Expenses:

GET /api/projects/\:projectId/expenses
POST /api/projects/\:projectId/expenses

Materials:

GET /api/projects/\:projectId/materials

Reports:

GET /api/reports/project/\:projectId
GET /api/reports/client/\:clientId
GET /api/reports/profit-loss

---

# 47. FRONTEND ROUTES

Create routes:

/dashboard

/clients

/clients/\:id

/projects

/projects/\:id

/projects/\:id/overview

/projects/\:id/contract

/projects/\:id/boq

/projects/\:id/activities

/projects/\:id/work-updates

/projects/\:id/measurements

/projects/\:id/progress

/projects/\:id/materials

/projects/\:id/expenses

/projects/\:id/bills

/projects/\:id/payments

/projects/\:id/advance

/projects/\:id/retention

/projects/\:id/documents

/projects/\:id/reports

/suppliers

/purchases

/warehouse

/invoices

/payments

/expenses

/reports

/users

/settings

/audit-logs

---

# 48. UI/UX

Use a professional construction/ERP dashboard.

Requirements:

- Responsive
- Desktop-first
- Mobile friendly
- Clean sidebar
- Top navbar
- Breadcrumb
- Cards
- Tables
- Modal forms
- Drawer forms
- Tabs
- Progress bars
- Charts
- Timeline
- Gantt chart
- Status badges
- Confirmation dialogs
- Toast notifications
- Loading skeletons
- Empty states
- Error states

Use consistent spacing and typography.

Avoid excessive animations.

---

# 49. FORM VALIDATION

Use:

React Hook Form
\+
Zod

Validate:

- Required fields
- Numeric fields
- Dates
- Email
- Phone
- Amount
- Quantity
- Percentage

Prevent invalid dates:

Actual End Date cannot be before Actual Start Date.

Project End Date cannot be before Start Date.

Invoice due date cannot be before invoice date.

---

# 50. SECURITY

Implement:

- JWT authentication
- Refresh tokens
- Password hashing
- Role-based authorization
- Project-level authorization
- Request validation
- Rate limiting
- CORS
- Helmet
- Secure HTTP headers
- File validation
- File size limits
- Error handling
- Audit logging

Never expose password hashes.

Never trust client-side permissions.

Always verify permissions on backend.

---

# 51. ERROR HANDLING

Use centralized Express error handling.

Return consistent response:

{
success: false,
message: "Something went wrong",
errors: []
}

Success:

{
success: true,
message: "Project created successfully",
data: {}
}

---

# 52. PROJECT CREATION FLOW

When creating a project:

Step 1:
Select Client

Step 2:
Enter Project Information

Step 3:
Create Contract

Step 4:
Create BOQ

Step 5:
Create Work Activity Schedule

Step 6:
Assign Project Team

Step 7:
Set Project Start Date

Step 8:
Set Planned Completion Date

Step 9:
Set Advance/Retention rules

Step 10:
Project becomes active.

---

# 53. DAILY SITE UPDATE FLOW

Site Engineer opens:

Project
→ Work Updates
→ Add Daily Update

Select:

Date
Activity
Floor
Work Done
Quantity
Progress
Workers
Remarks
Photos

Submit.

Then:

Pending Approval
→ Project Manager
→ Approved

Approved update affects project progress.

---

# 54. BILLING FLOW

BOQ
→ Measurement
→ Approved Measurement
→ Current Quantity
→ RA Bill
→ Advance Recovery
→ Retention
→ VAT/Tax
→ Net Payable
→ Approval
→ Invoice
→ Payment
→ Ledger

---

# 55. COMPLETE PROJECT FLOW

Project Created

↓

Contract Signed

↓

BOQ Created

↓

Work Schedule Created

↓

Site Work Started

↓

Daily Work Updates

↓

Measurements

↓

Floor Casting

↓

Brick Wall

↓

Plaster

↓

Electrical/Plumbing

↓

Finishing

↓

Final Inspection

↓

All Work Complete

↓

Final Bill

↓

Final Payment

↓

Retention Release

↓

Project Closed

---

# 56. PROJECT CLOSING

Project cannot be closed unless authorized user confirms:

- All required activities completed
- Final measurement completed
- Final bill completed
- Payment status checked
- Material reconciliation completed
- Outstanding expenses checked
- Documents uploaded
- Completion certificate uploaded

Then:

Project Status = Completed

Record:

Actual Completion Date.

---

# 57. IMPORTANT BUSINESS RULES

Implement these rules:

1. Every project belongs to exactly one client.
2. Every bill belongs to one project.
3. Every measurement belongs to a BOQ item.
4. Every daily work update belongs to a project and activity.
5. Every expense must belong to a project unless explicitly marked as company-level expense.
6. Every material transaction must reference a warehouse/project.
7. Every payment must reference the correct financial record.
8. Advance recovery cannot exceed remaining advance.
9. Retention cannot exceed configured retention amount.
10. Bill quantity cannot exceed approved BOQ quantity unless variation is approved.
11. Deleted financial records should use soft delete or reversal instead of permanent deletion.
12. Important approved records cannot be edited by unauthorized users.
13. Every important change must create an audit log.
14. Project progress should be calculated from actual work/BOQ data.
15. Planned vs actual dates must be preserved permanently.

---

# 58. SOFT DELETE

Do not permanently delete important records.

Use:

isDeleted
deletedAt
deletedBy

Especially for:

- Bills
- Payments
- Expenses
- Measurements
- Work Updates
- Purchase
- Contracts

---

# 59. VARIATION / CHANGE ORDER

Construction projects often change.

Create Change Order module.

Fields:

- changeOrderId
- projectId
- description
- reason
- additionalQuantity
- additionalCost
- revisedContractValue
- approvedBy
- approvalDate
- status

Statuses:

Draft
Submitted
Approved
Rejected

Approved variation should update project contract value.

---

# 60. PROJECT BUDGET

Support:

Original Budget
Revised Budget
Actual Cost
Remaining Budget

Show:

Budget vs Actual

Example:

Budget = ৳2 Cr

Actual Cost = ৳1.6 Cr

Remaining = ৳40 L

If actual cost exceeds budget, show alert.

---

# 61. MOBILE SITE APP EXPERIENCE

Site engineer should be able to use mobile.

Mobile workflow:

Login
→ My Projects
→ Select Project
→ Today's Work
→ Add Update
→ Take Photo
→ Enter Quantity
→ Submit

Camera upload should work from mobile.

---

# 62. OFFLINE-FRIENDLY CONSIDERATION

Construction sites may have poor internet.

Design the frontend so future PWA/offline support can be added.

Daily updates can optionally be stored locally and synced when internet returns.

Do not implement fake offline sync unless properly designed.

---

# 63. NOTIFICATION CENTER

Create notification bell.

Categories:

- Approval
- Billing
- Payment
- Project
- Material
- Deadline
- System

Allow mark as read/unread.

---

# 64. SETTINGS

Settings:

- Company information
- Invoice numbering
- Project numbering
- Client numbering
- Currency
- VAT configuration
- Tax configuration
- Retention default
- Advance default
- Work activity templates
- Units
- Expense categories
- Material categories
- Notification settings

Do not hard-code business rules that should be configurable.

---

# 65. NUMBERING

Automatic numbering:

Clients:
CLI-0001

Projects:
PRJ-2026-0001

Contracts:
CON-2026-0001

Invoices:
INV-2026-0001

Bills:
RB-2026-0001

Payments:
PAY-2026-0001

Expenses:
EXP-2026-0001

Purchase:
PUR-2026-0001

Measurements:
MB-2026-0001

Daily Updates:
WU-2026-0001

Make numbering configurable.

---

# 66. PDF DOCUMENTS

Generate professional PDFs for:

- Invoice
- RA Bill
- Contractor Bill
- Payment Receipt
- BOQ
- Measurement Sheet
- Project Report
- Daily Work Report
- Completion Certificate

PDF should contain:

Company Logo
Company Information
Client Information
Project Information
Document Number
Date
Table
Totals
Signature
Company Seal

---

# 67. AUDIT TRAIL EXAMPLE

Activity:

Floor Casting

Created:
18-Aug-2026 08:30 AM

Created By:
Site Engineer Rahim

Updated:
18-Aug-2026 06:20 PM

Updated By:
Project Manager Karim

Status:
Completed

The system must preserve this history.

---

# 68. REPORT FILTER EXAMPLES

Support reports like:

"Show all delayed projects."

"Show Client XYZ's projects."

"Show projects where progress is below 50%."

"Show all bills unpaid for more than 30 days."

"Show all advances not fully recovered."

"Show all projects with budget overrun."

"Show all floor casting completed this month."

"Show all work updates from today."

"Show project-wise profit."

---

# 69. GLOBAL SEARCH EXAMPLE

Search:

PRJ-2026-0045

Return:

Project
Client
Contract
BOQ
Activities
Measurements
Bills
Payments
Expenses
Materials
Documents

Search:

INV-2026-0088

Return:

Invoice
Client
Project
Bill
Payment
Due

---

# 70. PERFORMANCE

Because there may be 100–1,000+ projects:

- Use server-side pagination
- Use indexed queries
- Avoid fetching entire collections
- Use aggregation pipelines for dashboard reports
- Use lean queries where appropriate
- Use selective population
- Avoid N+1 queries
- Cache expensive dashboard queries where useful

---

# 71. BACKEND ARCHITECTURE

Use clean architecture:

src/

config/
controllers/
services/
repositories/
models/
routes/
middlewares/
validators/
utils/
types/
constants/
jobs/
templates/

Business logic should not be placed directly inside controllers.

Controllers should be thin.

Services should contain business logic.

---

# 72. FRONTEND ARCHITECTURE

Use:

src/

components/
pages/
layouts/
features/
hooks/
services/
store/
types/
schemas/
utils/
constants/

Organize by feature where practical.

Example:

features/projects/
features/clients/
features/billing/
features/workUpdates/
features/materials/
features/reports/

---

# 73. API RESPONSE STANDARD

Use:

{
success: true,
message: "Success",
data: {},
meta: {
page: 1,
limit: 20,
total: 100
}
}

For errors:

{
success: false,
message: "Validation failed",
errors: []
}

---

# 74. TESTING

Create:

- Unit tests
- API integration tests
- Authentication tests
- Permission tests
- Billing calculation tests
- Advance recovery tests
- Retention tests
- Progress calculation tests

Especially test financial calculations carefully.

---

# 75. SEED DATA

Create seed data:

1 organization

25 clients:

15 corporate/company clients
10 individual/other clients

100 projects

Each project should contain:

- Contract
- BOQ
- Work activities
- Daily updates
- Expenses
- Materials
- Bills
- Payments

Create realistic sample data for testing.

---

# 76. IMPORTANT SAMPLE PROJECT

Create sample project:

Project:
PRJ-2026-0001

Client:
ABC Developers Ltd.

Project:
10-Storey Residential Building

Activities:

1. Site Preparation
2. Soil Filling
3. Foundation
4. Ground Floor Column
5. Ground Floor Beam
6. Ground Floor Slab Casting
7. 1st Floor Column
8. 1st Floor Beam
9. 1st Floor Slab Casting
10. Brick Wall
11. Plaster
12. Electrical
13. Plumbing
14. Tiles
15. Painting
16. Final Finishing
17. All Work Complete

Populate realistic dates and progress.

---

# 77. DESIGN REQUIREMENT

The UI should look like a modern enterprise ERP.

Use:

- Sidebar
- Header
- Dashboard cards
- Data tables
- Tabs
- Timeline
- Gantt
- Charts
- Progress bars
- Status badges
- Modal forms
- Confirmation dialogs

Do not make the interface look like a basic CRUD admin panel.

---

# 78. IMPORTANT DEVELOPMENT RULE

Do NOT generate the entire project in one giant file.

Use modular architecture.

Do NOT duplicate code.

Create reusable:

- DataTable
- Modal
- Form
- DatePicker
- StatusBadge
- ProgressBar
- FileUploader
- CurrencyInput
- SearchFilter
- Pagination
- ConfirmationDialog

---

# 79. DEVELOPMENT ORDER

Build in this order:

PHASE 1
Authentication
Users
Roles
Permissions
Organization

PHASE 2
Clients
Projects
Project Team

PHASE 3
Contracts
BOQ
Activities
Work Schedule

PHASE 4
Daily Work Updates
Measurements
Progress
Floor Tracking
Gantt Timeline

PHASE 5
Materials
Warehouse
Purchase
Suppliers

PHASE 6
Expenses
Labor
Subcontractors

PHASE 7
RA Bills
Invoices
Advance
Retention
Payments

PHASE 8
Accounting
Profit/Loss
Reports

PHASE 9
Documents
PDF
Excel
Notifications
Audit Logs

PHASE 10
Optimization
Testing
Security
Deployment

---

# 80. FINAL ACCEPTANCE CRITERIA

The finished system must allow this complete scenario:

A company creates a client.

↓

Client gets a project.

↓

Project gets a contract.

↓

BOQ is created.

↓

Work activities are scheduled.

↓

Site engineer starts work.

↓

"কাজ শুরু" date is recorded.

↓

"মাটি ভরাট" start/end date is recorded.

↓

Foundation dates are recorded.

↓

Floor casting date is recorded.

↓

Floor number is recorded.

↓

Casting quantity and materials are recorded.

↓

Photos are uploaded.

↓

Brick wall starts.

↓

Daily progress is entered.

↓

Plaster starts.

↓

Electrical/plumbing starts.

↓

Final work completes.

↓

All Work Complete date is recorded.

↓

Measurements are approved.

↓

RA Bill is generated.

↓

Advance is recovered.

↓

Retention is deducted.

↓

Invoice is generated.

↓

Payment is received.

↓

Expense/material costs are calculated.

↓

Project profit is calculated.

↓

Project is marked Completed.

↓

Final completion report is generated.

Every event must retain its historical date and user information.

---

# 81. MOST IMPORTANT REQUIREMENT

The system must maintain a complete historical timeline.

For every project, I must be able to answer:

- When did the project start?
- When did each work start?
- When did each work finish?
- Who updated it?
- What happened on a specific date?
- Which floor was cast on which date?
- How much work was completed?
- How much work remains?
- Was the work delayed?
- Why was it delayed?
- What materials were used?
- How much did the work cost?
- How much was billed?
- How much was paid?
- How much is due?
- How much advance remains?
- How much retention remains?
- What is the project profit?
- Who changed any record?

No historical data should be lost when records are updated.

Use immutable activity/audit history where appropriate.

---

# 82. FINAL GOAL

Build this as a real-world professional **Construction Management ERP**, not as a simple CRUD application.

The architecture must support:

25+ clients
100+ projects
1,000+ future projects
Multiple users
Multiple roles
Project-level permissions
Daily construction updates
Floor-wise tracking
Work timeline
BOQ
Measurement
Billing
Advance
Retention
Payment
Expense
Material
Warehouse
Profit/Loss
Reports
Documents
Audit trail

The application must be scalable, secure, maintainable, responsive, and production-ready.

Start by designing the database relationships and backend architecture first.

Then implement backend APIs.

Then implement frontend pages.

Then connect frontend with APIs.

Then implement calculations.

Then implement reports/PDF.

Then implement permissions and audit logs.

Finally perform testing and optimization.

Do not skip business logic.
Do not hard-code project/client limits.
Do not create fake calculations.
Do not use mock data in production logic.
Use proper validation and authorization everywhere.