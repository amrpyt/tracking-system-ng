# Roadmap: Engineering Office Tracking System

**Granularity:** Coarse (3-5 phases, 1-3 plans each)
**Total Phases:** 4
**Coverage:** 22/22 v1 requirements mapped

## Phases

- [ ] **Phase 1: Foundation** — Auth, schema, clients, permits, CSV import
- [ ] **Phase 2: Status Updates** — Permit status checkpoints and attachments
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

**Plans:** TBD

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

### Phase 3: Dashboard

**Goal:** Managers can view all permits in read-only dashboard with search and filtering.

**Depends on:** Phase 1

**Requirements:** DASH-01, DASH-02, DASH-03

**Success Criteria** (what must be TRUE):
1. Manager can view all permits in a sortable table (read-only)
2. Manager can search permits by client name
3. Manager can search permits by plot number
4. Manager can filter permits by type, area, or status

**Plans:** TBD

---

### Phase 4: Refinements

**Goal:** Users can view client account statements and see category-level progress indicators.

**Depends on:** Phase 2

**Requirements:** CLNT-03, DASH-04

**Success Criteria** (what must be TRUE):
1. Client account statement shows expense vs received for each permit
2. Dashboard displays category-level progress bars (Insurance, Excavation, Supervision)

**Plans:** TBD

---

## Progress Table

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundation | 0/3 | Not started | - |
| 2. Status Updates | 0/1 | Not started | - |
| 3. Dashboard | 0/2 | Not started | - |
| 4. Refinements | 0/1 | Not started | - |
