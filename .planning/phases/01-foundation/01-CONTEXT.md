# Phase 1: Foundation - Context

**Gathered:** 2026-04-12
**Status:** Ready for planning

<domain>
## Phase Boundary

Users authenticate, create clients and permits, and import historical CSV data. Manager gets read-only access; employees can edit permits.

</domain>

<decisions>
## Implementation Decisions

### Permit checkpoint fields
- **D-01:** Device permit fields: `insuranceSubmit`, `insuranceReceive`, `insuranceDate`, `insurancePayment`, `waterMeterSubmit`, `waterMeterPayment`, `supervisionSubmit`, `supervisionReceive`, `supervisionExport`, `miningSubmit`, `miningPayment`, `totalExpense`, `paidToOffice`, `amountDue`
- **D-02:** Excavation permit fields: `submission`, `feePayment`, `supervisionSubmit` (mirrors existing CSV structure)
- **D-03:** All checkpoint fields store: "تم" (done), "ت" (partial), date string, or empty (not done)

### Client schema
- **D-04:** Fields: `name` (string), `plotNumber` (string), `area` (string), `notes` (string)
- **D-05:** Linked permits via `clientId` attribute on permit DocTypes

### CSV column mapping approach
- **D-06:** Auto-detect headers from CSV row 1 using fuzzy matching ( arabic terms → field names)
- **D-07:** Manual override available for unmapped columns
- **D-08:** Batch import: 100 records per transaction

### Auth strategy
- **D-09:** Email/password via InstantDB built-in auth
- **D-10:** Role attribute on user: `employee` (can edit permits) or `manager` (read-only)
- **D-11:** Manager role has read-only access via CEL permissions (`auth.id == user.id` for write; no write rule for `role == "manager"`)

### Schema structure
- **D-12:** Three DocTypes: `Client`, `DevicePermit`, `ExcavationPermit`
- **D-13:** Each permit links to client via `clientId` (required relation)

### Claude's Discretion
- Specific UI component library choices (shadcn/ui vs plain CSS)
- CSS styling approach (Tailwind vs CSS modules vs inline styles)
- Page routing structure (file-based vs hash-based)

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Core docs
- `.planning/ROADMAP.md` §Phase 1 — Phase boundary, requirements, success criteria
- `.planning/REQUIREMENTS.md` §v1 — Auth, Client, DevicePermit, ExcavationPermit, CSV Import requirements
- `.planning/PROJECT.md` §Context — CSV structure, permit checkpoint types, status values

### InstantDB
- instantdb.com/docs/auth — Authentication (email/password)
- instantdb.com/docs/permissions — CEL-based role permissions
- instantdb.com/docs/patterns — Data model patterns

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- None yet — this is the first phase

### Established Patterns
- InstantDB JSON-based data model (from project docs)
- Batch processing for CSV imports (100 per transaction)
- Role-based access: employee (edit) + manager (read-only)

### Integration Points
- App entry connects to InstantDB via `@instantdb/react`
- Auth provider wraps app
- Routes: /login, /clients, /permits, /import

</code_context>

<specifics>
## Specific Ideas

- Checkpoint values: "تم" (done), "ت" (partial), date string, or blank — matches existing Arabic terminology
- CSV columns from `رخص الجهاز شهر 3- 2026.csv` and `تصاريح الحفر شهر3 -2026.csv` — existing data structure defines field names

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 01-foundation*
*Context gathered: 2026-04-12*