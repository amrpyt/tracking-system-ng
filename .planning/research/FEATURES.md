# Feature Research

**Domain:** Permit Tracking System (Engineering Office)
**Researched:** 2026-04-12
**Confidence:** MEDIUM

*Note: Web search tools unavailable. Research based on domain knowledge and project context. Claims should be verified when search tools become available.*

## Feature Landscape

### Table Stakes (Users Expect These)

Features users assume exist. Missing these = product feels broken.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Permit creation with core fields | Core workflow - no permit exists without basic info (client, plot number, permit type) | LOW | Fields: client name, plot number, area, permit type, submission date |
| Status checkpoint tracking | The entire value proposition - 15+ checkpoints per permit must be trackable | MEDIUM | Status types: "تم" (done), dates, partial markers, blank. Each category has multiple checkpoints |
| Dashboard with permit list | Managers need to see all permits in one view, not drill into each one | LOW | Table/grid view with key columns visible |
| Search by client name | Most common lookup - "where is client X's permit?" | LOW | Text search, should be instant |
| Search by plot number | Second most common lookup - "what's on plot Y?" | LOW | Exact match or partial |
| Status update by employees | Core workflow - employees update once, everyone sees it | LOW | Single-page update form, minimal clicks |
| View permit details | Drilling into a specific permit to see all checkpoint statuses | LOW | Detail view showing all ~15 checkpoints organized by category |

### Differentiators (Competitive Advantage)

Features that set the product apart. Not required, but valuable.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Visual status indicators | Managers see permit health at a glance - green (done), yellow (partial), red (pending) | LOW | Color coding per permit or per category. Aligns with core value: "managers see permit status instantly" |
| Category-level progress | Group checkpoints by category (Insurance, Excavation, Water, etc.) and show completion % | MEDIUM | e.g., "Insurance: 5/7 done" - lets manager spot which category is blocked |
| File attachments | Store permits, photos, receipts linked to each permit | MEDIUM | PDF/photo uploads per permit. Common in construction workflow |
| Client account statement | Per-client view: total expenses vs payments received vs outstanding | MEDIUM | Aggregates all permits for a client. Shows financial summary |
| Bulk CSV import | Seed system with existing data, migrate from spreadsheets | MEDIUM | Map CSV columns to fields. Historical import option |
| Category filtering on dashboard | Manager filters to "show only permits where Insurance is incomplete" | MEDIUM | Filter by category + status combination |
| Role-based access (Employee edit, Manager read-only) | Employees can update; managers cannot accidentally change data | LOW | Simple role separation without complex permissions |
| Print/export permit summary | Physical copy for field work or client handoff | LOW | Single permit overview as PDF |

### Anti-Features (Commonly Requested, Often Problematic)

Features that seem good but create problems.

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Email/push notifications | "I want to know when something changes" | Creates notification fatigue, adds complexity, requires user management | Dashboard is sufficient - "managers see permit status instantly" without notifications |
| Real-time collaborative editing | Multiple employees updating simultaneously | Over-engineering for 1-2 person workflow, increases system complexity | Sequential updates - one employee updates at a time, standard for small teams |
| Mobile app | "I want to update from the field" | Development cost doubled, maintenance burden, not in current scope | Desktop browser works on tablets in field |
| WhatsApp integration | "We communicate via WhatsApp" | Outside scope, platform policy issues, creates notification chaos | System is source of truth - check the system, not WhatsApp |
| Payment processing | "Can we accept payments in the system?" | PCI compliance, reconciliation complexity, not core value | Track payments manually, link to external payment system |
| Advanced analytics/reporting | "Can we see trends?" | Data volume too low for meaningful analytics, adds complexity | Simple counts and filters are sufficient for MVP |
| Custom fields per permit | "Every permit is different" | Data model complexity, import breaks, reporting harder | Fixed fields match existing CSV structure - 15 checkpoints per permit is the schema |

## Feature Dependencies

```
Dashboard View
    └──requires──> Permit List (basic query)
                       └──requires──> Permit DocType (data model)

Search by Client
    └──requires──> Client DocType (central link)

Search by Plot Number
    └──requires──> Permit DocType (plot field indexed)

Status Update
    └──requires──> Permit DocType (with checkpoint fields)
                       └──requires──> Dashboard View (to confirm change)

Category Progress Indicators
    └──requires──> Status Update (checkpoint data exists)

File Attachments
    └──enhances──> Permit DocType (enriches permit record)

Client Account Statement
    └──requires──> Client DocType
                       └──requires──> Permit DocType (linked)

Bulk CSV Import
    └──enhances──> Initial Data Seeding (not a core workflow feature)
```

### Dependency Notes

- **Dashboard requires Permit DocType:** The list view depends on having a structured permit document with status fields
- **Client Account Statement requires Client DocType:** Statement aggregates permits by client, so client must be a first-class entity
- **File Attachments enhance Permit DocType:** Not required for core workflow, but enriches the permit record
- **Bulk CSV Import seeds initial data:** Not a daily workflow - one-time migration, then employees use UI

## MVP Definition

### Launch With (v1)

Minimum viable product - what's needed to validate the concept.

- [ ] Permit creation with core fields (client, plot, area, permit type, date) - no permit exists without this
- [ ] Status checkpoint tracking (15 checkpoints as defined in PROJECT.md) - core value is visibility into these
- [ ] Dashboard with permit list view - managers need overview
- [ ] Search by client name - most common lookup
- [ ] Search by plot number - second most common lookup
- [ ] Status update by employees - core workflow
- [ ] Role-based access (Employee edit, Manager read-only) - prevents accidental changes
- [ ] Bulk CSV import - migrate existing data

### Add After Validation (v1.x)

Features to add once core is working.

- [ ] Visual status indicators (green/yellow/red) - "managers see permit status instantly" gets faster
- [ ] File attachments - employees currently share PDFs via WhatsApp, centralize here
- [ ] Category-level progress (e.g., "Insurance 5/7 done") - helps spot blocked categories
- [ ] Category filtering on dashboard - managers filter to problem areas

### Future Consideration (v2+)

Features to defer until product-market fit is established.

- [ ] Client account statement - requires Client DocType to be elevated from implicit to explicit
- [ ] Print/export permit summary - PDF generation adds complexity
- [ ] Client management with contact info - beyond basic name tracking

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Permit creation with core fields | HIGH | LOW | P1 |
| Status checkpoint tracking (~15 fields) | HIGH | MEDIUM | P1 |
| Dashboard permit list view | HIGH | LOW | P1 |
| Search by client name | HIGH | LOW | P1 |
| Search by plot number | HIGH | LOW | P1 |
| Status update by employees | HIGH | LOW | P1 |
| Role-based access (Employee/Manager) | HIGH | LOW | P1 |
| Bulk CSV import | HIGH | MEDIUM | P1 |
| Visual status indicators | MEDIUM | LOW | P2 |
| Category filtering on dashboard | MEDIUM | MEDIUM | P2 |
| Category-level progress | MEDIUM | MEDIUM | P2 |
| File attachments | MEDIUM | MEDIUM | P2 |
| Client account statement | MEDIUM | MEDIUM | P3 |
| Print/export permit summary | LOW | LOW | P3 |
| Client management (contact info) | LOW | HIGH | P3 |

**Priority key:**
- P1: Must have for launch (8 features)
- P2: Should have, add when possible (5 features)
- P3: Nice to have, future consideration (3 features)

## Competitor Feature Analysis

| Feature | Typical Permit Software | Spreadsheet Tracking | Our Approach |
|---------|------------------------|---------------------|--------------|
| Status checkpoints | Checkboxes or dropdowns | Cell values ("تم", dates) | Checkbox-style status - match current CSV values. "تم", dates, or blank. |
| Dashboard | Table with filters | Sort/filter in Excel | InstantDB table with quick filters. Manager sees all permits instantly. |
| Search | Text search, filters | Ctrl+F, manual | Built-in search by client name or plot number |
| File attachments | Upload section | Separate folders | Attachments linked to permit record |
| Client history | Linked records | VLOOKUP across sheets | Client DocType links all permits |
| CSV import | Often missing | Manual copy-paste | Bulk import with column mapping |
| Role separation | User roles, permissions | Shared file (all can edit) | Employee (edit) vs Manager (read-only) |

**How competitors handle the ~15 checkpoint problem:**
- Most permit software uses a simple "status" field (Pending/In Progress/Complete)
- None handle category-grouped checkpoints well
- Our approach: structured fields per category, grouped in UI by category (Insurance, Excavation, etc.)

## Sources

- Domain knowledge of permit tracking software products
- PROJECT.md context (existing CSV structure, two permit types, 15+ checkpoints)
- Engineering office workflow understanding (مكتب هندسي context)

---
*Feature research for: Engineering Office Permit Tracking System*
*Researched: 2026-04-12*