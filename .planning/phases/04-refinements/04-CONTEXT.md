# Phase 4: Refinements - Context

**Gathered:** 2026-04-13
**Status:** Ready for planning

<domain>
## Phase Boundary

Users view client account statements (expense vs received per permit) and see category-level progress indicators (Insurance, Excavation, Supervision) on the dashboard.

</domain>

<decisions>
## Implementation Decisions

### Account Statement: Location
- **D-01:** Account statement added as a new tab on ClientProfilePage (alongside existing "رخص الجهاز" and "تصاريح الحفر" sections)

### Account Statement: Content
- **D-02:** Per-permit financial breakdown — each permit shows `total_expense`, `paid_to_office`, `amount_due` fields
- **D-03:** Both device permits and excavation permits included in the statement
- **D-04:** Running balance computed per client (sum of `amount_due` across all permits minus sum of `paid_to_office`)

### Progress Bars: Placement
- **D-05:** Category-level progress bars placed in the DashboardPage header area as summary cards (above the table)
- **D-06:** Three cards: Insurance, Excavation, Supervision — positioned alongside existing permit count display

### Progress Bars: Metrics
- **D-07:** "Complete" = all key checkpoints in the category are marked "yes"
- **D-08:** Insurance progress = % of device permits where `insurance_submit`, `insurance_receive`, `insurance_payment` are all "yes"
- **D-09:** Excavation progress = % of excavation permits where `submission`, `fee_payment` are all "yes"
- **D-10:** Supervision progress = % of all permits where all supervision checkpoints are "yes" (supervision_submit/receive/export for device, supervision_submit for excavation)

### Design / Styling
- **D-11:** Use HeroUI v3 `Progress` component for the progress bars
- **D-12:** Summary cards styled with existing stone+amber design tokens
- **D-13:** Account statement uses the existing card layout pattern from ClientProfilePage

### Data Layer
- **D-14:** Supabase queries for account statement: `device_permits` and `excavation_permits` filtered by `client_id`
- **D-15:** Progress bars: aggregate queries counting permits where checkpoint fields = "yes"

### Claude's Discretion
- Specific color values for each progress bar (amber for in-progress, green for complete)
- Tab label wording for the account statement section
- Empty state design for clients with no financial data

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Project context
- `.planning/ROADMAP.md` §Phase 4 — Phase boundary and requirements (CLNT-03, DASH-04)
- `.planning/REQUIREMENTS.md` §CLNT-03 — "Account statement shows expense vs received per client"
- `.planning/REQUIREMENTS.md` §DASH-04 — "Category-level progress bars (Insurance, Excavation, etc.)"

### Prior phase decisions
- `.planning/phases/02.1-supabase-migration-inserted/02.1-CONTEXT.md` — Supabase schema, snake_case fields, data patterns
- `.planning/phases/03.2-mobile-responsiveness-and-heroui-component-migration/03.2-CONTEXT.md` — HeroUI v3, Tailwind v4, design tokens
- `src/pages/ClientProfilePage.tsx` — Existing profile page structure (tabs/sections pattern)
- `src/pages/DashboardPage.tsx` — Existing dashboard structure (header, search, filters, table)
- `src/lib/types.ts` — Financial field definitions (`total_expense`, `paid_to_office`, `amount_due`)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `DashboardPage.tsx` — Header area with `deviceCount`, `excavationCount`, `totalCount` — natural home for progress cards
- `ClientProfilePage.tsx` — Tab/section pattern for organizing permit groups — account statement fits as a new section
- `src/lib/types.ts` — `total_expense`, `paid_to_office`, `amount_due` fields already defined on `DevicePermitRecord`
- `src/index.css` — CSS design tokens (stone palette, amber accent) for progress bar styling
- HeroUI v3 `Progress` component (installed per Phase 03.2)

### Established Patterns
- `useState` + `useEffect` for data fetching (Supabase pattern)
- `supabase.from('table').select()` inside useEffect for queries
- Existing checkpoint badge styling via CSS classes (`.badge`, `.badge-success`, `.badge-warning`)
- React component with `Record<string, React.CSSProperties>` style objects

### Integration Points
- `src/pages/ClientProfilePage.tsx` — Add account statement section here
- `src/pages/DashboardPage.tsx` — Add progress bar summary cards in header
- `src/lib/types.ts` — No changes needed (fields already exist)
- `src/App.tsx` or router — No new routes needed (statement is on client profile)

</code_context>

<specifics>
## Specific Ideas

- Account statement label: "كشف الحساب" (account statement in Arabic)
- Progress bar labels: "التأمين" (Insurance), "الحفر" (Excavation), "الإشراف" (Supervision)
- Each progress bar shows X/Y permits complete with percentage

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

---

*Phase: 04-refinements*
*Context gathered: 2026-04-13*
*[auto] All gray areas resolved to recommended choices: new tab on ClientProfilePage, per-permit breakdown, header summary cards, all-checkpoints-complete metric*
