# Project Research Summary

**Project:** NG-Mohamed Permit Tracking System
**Domain:** Engineering Office Permit Management (Arabic)
**Researched:** 2026-04-12
**Confidence:** MEDIUM

## Executive Summary

This is a permit tracking system for an engineering office (مكتب هندسي) managing two permit types: device permits and excavation permits. Each permit tracks 15+ status checkpoints across categories like insurance, excavation, water meter, and supervision. The system needs role-based access where employees update permit status and managers have read-only dashboard access.

Research strongly recommends building on InstantDB with React 18 and TypeScript. InstantDB provides serverless architecture with generous free tier, real-time sync, built-in auth, and CEL-based permissions that match the role-based requirements exactly. The core pattern is clients as central entities linked to permits, with JSON status fields for flexible checkpoint tracking.

Key risks identified: (1) `merge()` must be used instead of `update()` for partial status updates or all checkpoint data wipes, (2) CSV imports must batch into groups of 100 to avoid transaction timeouts, (3) all searchable/sortable fields must be indexed from day one or queries will silently fail. These pitfalls are preventable if addressed during the phased implementation.

## Key Findings

### Recommended Stack

The stack is React 18 + TypeScript as the frontend foundation, powered by `@instantdb/react` as the data layer. InstantDB's SDK provides `useQuery` for reactive data fetching and `useTransact` for atomic mutations. Supporting libraries include `papaparse` for CSV import, `@tanstack/react-table` for the manager dashboard, `react-hook-form` for employee update forms, and `zod` for schema validation.

InstantDB's schema is TypeScript-based (`instant.schema.ts`) and deployed via `instant-cli`. The data model uses names, attributes, and links rather than traditional tables. Relationships are bi-directional: clients link to their permits, permits link back to their client.

**Core technologies:**
- InstantDB (cloud, free tier): Serverless backend with real-time sync, offline support, and built-in auth
- `@instantdb/react` (latest): React SDK with useQuery/useTransact hooks - most mature InstantDB SDK
- React 18.x: Frontend framework with dedicated InstantDB support
- TypeScript 5.x: Type safety throughout the schema and components
- `papaparse`: CSV parsing for bulk import of existing permit data
- `@tanstack/react-table`: Manager dashboard with sorting, filtering, and pagination

### Expected Features

**Must have (table stakes):**
- Permit creation with core fields (client name, plot number, area, permit type, date)
- Status checkpoint tracking: 15+ checkpoints per permit across categories (Insurance, Excavation, Water, Supervision)
- Dashboard with permit list view for managers
- Search by client name and by plot number
- Status update by employees with immediate sync to manager dashboard
- Role-based access: employees can edit, managers are read-only
- Bulk CSV import: migrate existing spreadsheet data

**Should have (competitive):**
- Visual status indicators (green/yellow/red) for at-a-glance permit health
- Category-level progress (e.g., "Insurance: 5/7 done")
- Category filtering on dashboard
- File attachments for permits, photos, receipts

**Defer (v2+):**
- Client account statements (requires Client DocType elevation)
- Print/export permit summaries (PDF generation complexity)
- Advanced analytics and reporting

### Architecture Approach

The architecture centers on InstantDB's namespace/attribute/link pattern. The client singleton (`lib/db.ts`) is the single connection point for all components. Two parallel entity structures exist: DevicePermit and ExcavationPermit, sharing UI patterns but different field sets. JSON status fields (`i.json()`) store semi-structured checkpoint data matching the Arabic CSV format directly.

**Major components:**
1. `instant/schema.ts`: Data model defining clients, devicePermits, excavationPermits with their attributes and links
2. `instant/perms.ts`: CEL-based permission rules enforcing employee-only writes, manager-only reads
3. `lib/db.ts`: InstantDB client singleton exported throughout the app
4. `hooks/usePermits.ts`: InstaQL query encapsulation with role-based filtering
5. `utils/csvParser.ts`: CSV parsing with explicit column mapping and value normalization
6. `components/dashboard/ManagerDashboard.tsx`: Read-only permit list with search/filter
7. `components/permits/PermitForm.tsx`: Employee-facing status update form

### Critical Pitfalls

1. **`update()` vs `merge()`**: Using `update()` for status checkpoints wipes all other checkpoint fields. Always use `merge()` when updating individual status fields.

2. **Missing indexes on search fields**: InstantDB requires `.indexed()` on all fields used in `where` or `order` clauses. Without indexes on `plotNumber`, `clientName`, and status fields, queries fail silently.

3. **Bulk CSV import transaction size**: A single transaction with 200+ permits and 15+ fields each exceeds InstantDB's size limit. Must batch into groups of 100.

4. **`data.ref()` syntax in permissions**: CEL's `data.ref()` returns a list. Comparisons must use `in` not `==`, and must end with `.id` or the attribute name. Wrong: `auth.id == data.owner`, Correct: `auth.id in data.ref('owner.id')`.

5. **CSV column mapping assumptions**: Arabic column names vary between exports. Must use explicit header-to-field mapping, not positional indexing. Missing columns must throw errors before import proceeds.

## Implications for Roadmap

Based on research, a four-phase approach emerges:

### Phase 1: Foundation (Schema + Auth + Basic Import)
**Rationale:** Core data model must exist before any UI. Permissions gate the entire app. Bulk import validates the schema works with real data.

**Delivers:** InstantDB schema with clients and both permit types, client singleton, auth setup, role-based permissions, and batched CSV import.

**Addresses:** P1 features (permit creation, search, role-based access, CSV import)

**Avoids:** Pitfall 2 (indexes), Pitfall 3 (transaction batching), Pitfall 7 (linking vs embedding), Pitfall 9 (permission lockdown)

### Phase 2: Status Updates (Employee-Facing)
**Rationale:** Core workflow - employees update permit status checkpoints. Must use `merge()` correctly and handle all checkpoint categories.

**Delivers:** Permit detail view, status update form with checkpoint grouping by category (Insurance, Excavation, etc.), optimistic updates via `useTransact`.

**Addresses:** P1 (status update by employees), P2 (visual indicators, category progress)

**Avoids:** Pitfall 1 (merge vs update), Pitfall 6 (null/empty handling)

### Phase 3: Manager Dashboard
**Rationale:** Managers need read-only overview with search and filtering. Dashboard aggregates data and renders linked client names correctly.

**Delivers:** Permit list table with `@tanstack/react-table`, search by client name and plot number, category filters, sorting, pagination.

**Addresses:** P1 (dashboard, search), P2 (category filtering)

**Avoids:** Pitfall 4 (data.ref syntax), Pitfall 10 (nested query syntax), Pitfall 11 (non-indexed sort), Pitfall 12 (or/and array syntax)

### Phase 4: Refinements
**Rationale:** Polish features that enhance but don't block launch.

**Delivers:** File attachments, print/export, category-level progress indicators.

**Addresses:** P2 features (file attachments, category progress, visual indicators)

### Phase Ordering Rationale

- Schema first because all components depend on it
- Permissions early because they gate everything
- CSV import in Phase 1 to validate data model works with existing data
- Status updates in Phase 2 because it's the core employee workflow
- Dashboard last because it builds on everything else and has well-documented InstantDB patterns

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 1 (CSV Import):** Need to verify exact CSV column names and handle Arabic header normalization. May need phase-specific research on PapaParse handling of Arabic encoding.

Phases with standard patterns (skip research-phase):
- **Phase 2 (Status Updates):** InstantDB merge() pattern is well-documented. Only requires attention to the pitfall prevention checklist.
- **Phase 3 (Dashboard):** InstaQL query patterns are standard across InstantDB projects.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | MEDIUM | InstantDB docs are comprehensive, but npm package versions could not be verified (403). Community consensus is strong. |
| Features | MEDIUM | Domain knowledge and project context, but web search was unavailable. Claims should be verified when search becomes available. |
| Architecture | MEDIUM | Based on official InstantDB patterns, but applied to this specific domain (Arabic permit tracking). Standard patterns translate well. |
| Pitfalls | HIGH | Core pitfalls (merge, indexes, data.ref) sourced from official InstantDB documentation. Domain-specific pitfalls are inferred from patterns. |

**Overall confidence:** MEDIUM

### Gaps to Address

- **CSV exact column names:** Arabic column headers in the actual CSV file need verification. Assumed based on PROJECT.md context but not confirmed.
- **15+ checkpoint field names:** Exact Arabic names for each checkpoint field need confirmation from the CSV or PROJECT.md.
- **InstantDB free tier limits:** Transaction size limits and storage limits for the free tier need verification.
- **Auth provider:** Whether magic codes are sufficient or if Google/Apple OAuth is required.

## Sources

### Primary (HIGH confidence)
- [InstantDB Documentation](https://www.instantdb.com/docs) - Core concepts, data modeling, permissions, InstaML/InstaQL syntax
- [InstantDB Patterns](https://www.instantdb.com/docs/patterns.md) - Architectural patterns and best practices

### Secondary (MEDIUM confidence)
- [InstantDB GitHub](https://github.com/instantdb/instant) - SDK structure and examples
- [Domain Knowledge] - Engineering office permit tracking patterns, Arabic CSV structure from PROJECT.md

### Tertiary (LOW confidence)
- [npmjs.com] - Package versions unverified (403 restriction), require validation before production use

---
*Research completed: 2026-04-12*
*Ready for roadmap: yes*