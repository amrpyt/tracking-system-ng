# Roadmap: Engineering Office Tracking System

**Granularity:** Coarse (3-5 phases, 1-3 plans each)
**Total Phases:** 4
**Coverage:** 22/22 v1 requirements mapped

## Phases

- [x] **Phase 1: Foundation** — Auth, schema, clients, permits, CSV import
- [x] **Phase 2: Status Updates** — Permit status checkpoints and attachments
- [x] **Phase 2.1: Supabase Migration** — Replace InstantDB with Supabase backend (INSERTED)
- [ ] **Phase 3: Dashboard** — Manager read-only view with search/filter
- [ ] **Phase 4: Refinements** — Account statements and progress indicators

---

## Phase Details

### Phase 1: Foundation

**Goal:** Users can authenticate, create clients and permits, and import historical CSV data.

**Depends on:** Nothing (first phase)

**Requirements:** AUTH-01, AUTH-02, AUTH-03, AUTH-04, CLNT-01, CLNT-02, DVP-01, DVP-03, EXP-01, EXP-03, IMPT-01, IMPT-02, IMPT-03

**Success Criteria** (what must be TRUE):
1. User can sign up with email/password and log in
2. User session persists across browser refresh (stays logged in)
3. Manager role has read-only access (cannot edit)
4. Employee role can create and edit permits
5. Client record can be created with name, plot number, area, notes
6. Client profile displays linked permits
7. Device permit can be created and linked to client
8. Excavation permit can be created and linked to client
9. CSV file can be bulk-imported with automatic header detection
10. Import processes in batches of 100 to avoid timeouts

**Plans:** 3 plans

Plans:
- [ ] 02.1-01-PLAN.md — Wave 1: Package swap, Supabase client, SQL migrations, useAuth rewrite, types snake_case, App.tsx
- [ ] 02.1-02-PLAN.md — Wave 2: Migrate all pages/components (LoginPage, Sidebar, ClientForm, ActivityLog, PermitAttachments, 7 query pages)
- [ ] 02.1-03-PLAN.md — Wave 3: Delete InstantDB files, update csvParser, BLOCKING schema push checkpoint, final verification

**UI hint:** yes

---

### Phase 2: Status Updates

**Goal:** Employees can update permit status checkpoints; files can be attached to permits.

**Depends on:** Phase 1

**Requirements:** DVP-02, EXP-02, DVP-04, EXP-04

**Success Criteria** (what must be TRUE):
1. Employee can update device permit status checkpoints (insurance, excavation, supervision, etc.)
2. Employee can update excavation permit status checkpoints
3. Files (PDFs/photos) can be attached to device permits
4. Files (PDFs/photos) can be attached to excavation permits

**Plans:** 1 plan

Plans:
- [ ] 02-01-PLAN.md — PermitDetailPage with inline checkpoint editing, file attachments, and activity log

**UI hint:** yes

---

### Phase 2.1: Supabase Migration (INSERTED)

**Goal:** Replace InstantDB backend with Supabase — Postgres schema, RLS policies, email OTP auth, Supabase Storage.

**Depends on:** Phase 1 (Foundation)

**Requirements:** (Backend migration — no new user-facing requirements)

**Success Criteria** (what must be TRUE):
1. All `@instantdb/*` packages removed from `package.json`
2. `supabase-js` client replaces `clientDb` — auth, queries, writes, storage all work
3. Postgres schema deployed via Supabase SQL Editor
4. RLS policies enforce employee (full CRUD) vs manager (read-only)
5. Email/password login works end-to-end
6. All existing data migrated or re-created
7. File attachments work via Supabase Storage bucket
8. CSV import writes to Supabase

**Plans:** 3 plans

Plans:
- [ ] 02.1-01-PLAN.md — Wave 1: Package swap, Supabase client, SQL migrations, useAuth rewrite, types snake_case, App.tsx
- [ ] 02.1-02-PLAN.md — Wave 2: Migrate all pages/components (LoginPage, Sidebar, ClientForm, ActivityLog, PermitAttachments, 7 query pages)
- [ ] 02.1-03-PLAN.md — Wave 3: Delete InstantDB files, update csvParser, BLOCKING schema push checkpoint, final verification

---

### Phase 3: Dashboard

**Goal:** Managers can view all permits in read-only dashboard with search and filtering.

**Depends on:** Phase 1

**Requirements:** DASH-01, DASH-02, DASH-03

**Success Criteria** (what must be TRUE):
1. Manager can view all permits in a sortable table (read-only)
2. Manager can search permits by client name
3. Manager can search permits by plot number
4. Manager can filter permits by type, area, or status

**Plans:** 3 plans

Plans:
- [x] 03-01-PLAN.md — Sortable permit table for managers (client name, type, area, status, date)
- [x] 03-02-PLAN.md — Search by client name and plot number
- [x] 03-03-PLAN.md — Filter by type, area, and status (stacked with search)

---

### Phase 03.1: refine the UI using frontend skill (INSERTED)

**Goal:** Improve UI/UX of DashboardPage with skeleton loaders, pagination, responsive design, and visual polish using existing CSS tokens.

**Depends on:** Phase 3 (Dashboard)

**Requirements:** TBD

**Plans:** 1 plan

Plans:
- [x] 03.1-01-PLAN.md — Skeleton loaders, pagination (25/page), responsive design (mobile hide date), visual polish (hover/focus)

---

### Phase 03.2: Mobile responsiveness and HeroUI component migration (INSERTED)

**Goal:** Tablet-responsive CSS (768px/1024px breakpoints, sidebar collapse, table column hiding) and selective HeroUI v3 component migration (inputs, buttons, selects, badges) for DashboardPage and PermitDetailPage.

**Depends on:** Phase 3

**Requirements:** REQ-03.2-01 through REQ-03.2-10

**Success Criteria** (what must be TRUE):
1. Sidebar collapses to icons-only at 1024px and below, full labels above 1024px
2. Dashboard table date column is hidden at 768px and below
3. Filter row stacks vertically at 768px and below, horizontal above 768px
4. Tailwind CSS v4 and HeroUI v3 packages installed and integrated
5. DashboardPage uses HeroUI Input, Select, and Button components
6. PermitDetailPage uses HeroUI Input, Select, and Button components

**Plans:** 2 plans

Plans:
- [ ] 03.2-01-PLAN.md — Wave 1: Responsive CSS breakpoints, sidebar collapse, CSS class extraction (Sidebar, LoginPage), commit pending work
- [ ] 03.2-02-PLAN.md — Wave 2: Tailwind v4 + HeroUI v3 setup, DashboardPage and PermitDetailPage component swap

---

### Phase 4: Refinements

**Goal:** Users can view client account statements and see category-level progress indicators.

**Depends on:** Phase 2

**Requirements:** CLNT-03, DASH-04

**Success Criteria** (what must be TRUE):
1. Client account statement shows expense vs received for each permit
2. Dashboard displays category-level progress bars (Insurance, Excavation, Supervision)

**Plans:** 3 plans

Plans:
- [ ] 02.1-01-PLAN.md — Wave 1: Package swap, Supabase client, SQL migrations, useAuth rewrite, types snake_case, App.tsx
- [ ] 02.1-02-PLAN.md — Wave 2: Migrate all pages/components (LoginPage, Sidebar, ClientForm, ActivityLog, PermitAttachments, 7 query pages)
- [ ] 02.1-03-PLAN.md — Wave 3: Delete InstantDB files, update csvParser, BLOCKING schema push checkpoint, final verification

---

## Progress Table

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundation | 3/3 | ✅ Complete | 2026-04-13 |
| 2. Status Updates | 1/1 | ✅ Complete | 2026-04-13 |
| 2.1 Supabase Migration | 3/3 | ✅ Complete | 2026-04-13 |
| 3. Dashboard | 3/3 | ✅ Complete | 2026-04-13 |
| 3.1 UI Refinement | 1/1 | ✅ Complete | 2026-04-13 |
| 3.2 Mobile + HeroUI | 0/2 | Not started | - |
| 4. Refinements | 0/1 | Not started | - |
