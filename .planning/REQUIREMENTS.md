# Requirements: Engineering Office Tracking System

**Defined:** 2026-04-12
**Core Value:** Managers see permit status instantly without calling employees. Employees update once; everyone sees the truth.

## v1 Requirements

### Authentication

- [ ] **AUTH-01**: User can sign up with email and password
- [ ] **AUTH-02**: User session persists across browser refresh
- [ ] **AUTH-03**: Manager role has read-only access (no edit)
- [ ] **AUTH-04**: Employee role can edit permit status fields

### Clients

- [ ] **CLNT-01**: Create client record with name, plot number, area, notes
- [ ] **CLNT-02**: View client profile with linked permits
- [ ] **CLNT-03**: Account statement shows expense vs received per client

### Device Permits (رخص الجهاز)

- [ ] **DVP-01**: Create device permit linked to client
- [ ] **DVP-02**: Update status checkpoints (تقديم, استلام, تصدير, سداد الرسوم, etc.)
- [ ] **DVP-03**: View device permit with all status fields
- [ ] **DVP-04**: Attach files (PDFs/photos) to permit

### Excavation Permits (تصاريح الحفر)

- [ ] **EXP-01**: Create excavation permit linked to client
- [ ] **EXP-02**: Update status checkpoints (تقديم, دفع الرسوم, etc.)
- [ ] **EXP-03**: View excavation permit with all status fields
- [ ] **EXP-04**: Attach files (PDFs/photos) to permit

### CSV Import

- [ ] **IMPT-01**: Bulk import clients and permits from CSV
- [ ] **IMPT-02**: Map CSV columns to permit fields (with header detection)
- [ ] **IMPT-03**: Batch import in groups of 100 to avoid timeouts

### Dashboard

- [ ] **DASH-01**: View all permits in table (read-only for managers)
- [ ] **DASH-02**: Search by client name or plot number
- [ ] **DASH-03**: Filter by permit type, area, status
- [ ] **DASH-04**: Category-level progress bars (Insurance, Excavation, etc.)

## v2 Requirements

### Notifications
- **NOTF-01**: Email/push notifications for status changes
- **NOTF-02**: Reminder for stalled permits

### Export
- **EXPR-01**: Export permit data to PDF
- **EXPR-02**: Print account statements

## Out of Scope

| Feature | Reason |
|---------|--------|
| Email/push notifications | Manual updates only per user request |
| Payment processing | Tracking expense vs received only |
| Mobile app | Desktop browser access only |
| WhatsApp integration | Not requested |
| Real-time collaboration | Not required |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| AUTH-01 | Phase 1 | Pending |
| AUTH-02 | Phase 1 | Pending |
| AUTH-03 | Phase 1 | Pending |
| AUTH-04 | Phase 1 | Pending |
| CLNT-01 | Phase 1 | Pending |
| CLNT-02 | Phase 1 | Pending |
| CLNT-03 | Phase 4 | Pending |
| DVP-01 | Phase 1 | Pending |
| DVP-02 | Phase 2 | Pending |
| DVP-03 | Phase 1 | Pending |
| DVP-04 | Phase 4 | Pending |
| EXP-01 | Phase 1 | Pending |
| EXP-02 | Phase 2 | Pending |
| EXP-03 | Phase 1 | Pending |
| EXP-04 | Phase 4 | Pending |
| IMPT-01 | Phase 1 | Pending |
| IMPT-02 | Phase 1 | Pending |
| IMPT-03 | Phase 1 | Pending |
| DASH-01 | Phase 3 | Pending |
| DASH-02 | Phase 3 | Pending |
| DASH-03 | Phase 3 | Pending |
| DASH-04 | Phase 4 | Pending |

**Coverage:**
- v1 requirements: 21 total
- Mapped to phases: 21
- Unmapped: 0 ✓

---
*Requirements defined: 2026-04-12*
*Last updated: 2026-04-12 after research synthesis*