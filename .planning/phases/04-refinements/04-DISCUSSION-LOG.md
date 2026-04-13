# Phase 4: Refinements - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-04-13
**Phase:** 04-refinements
**Areas discussed:** Account Statement Location, Account Statement Content, Progress Bars Placement, Progress Bars Metrics

---

## Account Statement Location

| Option | Description | Selected |
|--------|-------------|----------|
| New tab on ClientProfilePage | Keeps client data together, natural extension of existing checkpoint view | ✓ |
| Standalone route (`/clients/:id/account`) | Clean separation, can be shared/printed | |
| Dashboard widget | Visible at-a-glance | |

**User's choice:** Recommended — New tab on ClientProfilePage
**Notes:** `--analyze` mode: all areas resolved to recommended options

---

## Account Statement Content

| Option | Description | Selected |
|--------|-------------|----------|
| Per-permit financial breakdown | Shows what drove each number | ✓ |
| Client-level summary only | Simple, one balance number | |
| Both summary + expandable breakdown | Full transparency | |

**User's choice:** Recommended — Per-permit breakdown
**Notes:** Matches existing per-permit checkpoint display pattern

---

## Progress Bars Placement

| Option | Description | Selected |
|--------|-------------|----------|
| Header summary cards above the table | High visibility, at-a-glance | ✓ |
| Inline with table (new column) | Doesn't change layout much | |
| Dedicated summary section above table | Clean separation from table | |

**User's choice:** Recommended — Header summary cards
**Notes:** Natural placement alongside existing permit count display

---

## Progress Bars Metrics

| Option | Description | Selected |
|--------|-------------|----------|
| All checkpoints complete = 100% | Strict completion tracking | ✓ |
| Any checkpoint done = partial credit | Shows meaningful progress | |
| Weighted by fee/importance | Most accurate financial view | |

**User's choice:** Recommended — All checkpoints = 100%
**Notes:** Matches existing `computeDeviceStatus` logic in DashboardPage.tsx

---

## Claude's Discretion

- Specific color values for each progress bar (amber for in-progress, green for complete)
- Tab label wording for the account statement section
- Empty state design for clients with no financial data

## Deferred Ideas

None — discussion stayed within phase scope.
