# Pitfalls Research

**Domain:** Permit Tracking System (Engineering Office) with InstantDB
**Researched:** 2026-04-12
**Confidence:** HIGH (InstantDB pitfalls from official docs) / MEDIUM (domain-specific from pattern analysis)

## Critical Pitfalls

### Pitfall 1: Using `update()` Instead of `merge()` for Nested Status Objects

**What goes wrong:**
When updating a single status checkpoint (e.g., marking "insurance_submit" as done), all other checkpoint fields on that permit get wiped to `null`. The permit appears to lose all its other status data.

**Why it happens:**
InstantDB's `update()` action performs a shallow replace - it sets the entire entity to the provided data. This is a common Firebase/InstantDB gotcha. With 15+ status checkpoints per permit, developers naturally reach for `update()` to change one field and accidentally wipe the rest.

**How to avoid:**
Always use `merge()` for updating permit status checkpoints:
```javascript
// WRONG - wipes all other fields
db.transact(db.tx.permits[permitId].update({ insurance_submit: 'تم' }));

// CORRECT - preserves all other fields
db.transact(db.tx.permits[permitId].merge({ insurance_submit: 'تم' }));
```

**Warning signs:**
- Status fields randomly becoming null after updates
- Import overwrites existing data unexpectedly
- Only the most recently updated field appears to work

**Phase to address:** Phase 2 (Status Update Feature) - requires explicit merge() usage in all update code

---

### Pitfall 2: Forgetting to Index Fields Used in Search/Filter

**What goes wrong:**
Dashboard queries for "search by client name" or "filter by plot number" fail silently or return no results. The UI shows empty tables even though data exists.

**Why it happens:**
InstantDB requires `.indexed()` on any field used in `where` clauses or `order`. Without it, queries fail or ignore those fields. This trips up developers new to InstantDB who assume all fields are queryable by default.

**How to avoid:**
Define indexes on frequently queried fields in the schema:
```typescript
permits: i.entity({
  plotNumber: i.string().indexed(),
  area: i.string().indexed(),
  // status checkpoints should also be indexed for filtering
  insurance_submit: i.string().indexed(),
  excavation_submit: i.string().indexed(),
}),
clients: i.entity({
  name: i.string().indexed(),  // for client name search
}),
```

**Warning signs:**
- Search returns no results but data exists
- Filter dropdowns don't work
- Sorting fails with field errors

**Phase to address:** Phase 1 (Schema Setup) - must define indexes before any queries are written

---

### Pitfall 3: Bulk CSV Import Transaction Size Causing Timeouts

**What goes wrong:**
Importing the existing CSV with 200+ permits causes the browser to freeze or the import to fail with a timeout error. No data gets imported.

**Why it happens:**
InstantDB transactions have size limits. A single transaction with 200 permits, each having 15+ status fields, exceeds the limit. Developers often try to import everything in one `db.transact()` call.

**How to avoid:**
Batch imports into groups of 100 or fewer entities:
```javascript
// Batch helper for large imports
async function importPermits(permitRecords) {
  const BATCH_SIZE = 100;
  for (let i = 0; i < permitRecords.length; i += BATCH_SIZE) {
    const batch = permitRecords.slice(i, i + BATCH_SIZE);
    const tx = batch.map(record => 
      db.tx.permits[id()].create(mapRecordToPermit(record))
    );
    await db.transact(tx);
  }
}
```

**Warning signs:**
- Browser becomes unresponsive during import
- "Transaction too large" errors
- Import progress bar freezes

**Phase to address:** Phase 1 (Bulk Import Feature) - must implement batching before any CSV import

---

### Pitfall 4: Misusing `data.ref()` in Permission Rules

**What goes wrong:**
Employees cannot update permits they own, or managers cannot view data they should have access to. The permission system appears broken - nothing works or everything is blocked.

**Why it happens:**
`data.ref()` always returns a list (CEL array), but developers use `==` instead of `in` for comparisons, or forget to end with an attribute. Common mistakes:
- `auth.id == data.owner.id` (should use `in`)
- `auth.id in data.ref('owner')` (missing `.id`)
- `data.ref('owner.id') == auth.id` (wrong operator, should be `in`)

**How to avoid:**
Follow the CEL list pattern for all ref comparisons:
```cel
// Correct pattern for checking ownership
auth.id in data.ref('owner.id')

// Correct pattern for role-based access
'manager' in auth.ref('$user.role')
```

**Warning signs:**
- Permission denied errors for valid users
- No errors but data never appears
- Role checks always fail

**Phase to address:** Phase 1 (Auth & Permissions Setup)

---

### Pitfall 5: CSV Column Mapping Assumptions Causing Data Loss

**What goes wrong:**
After importing CSV data, status checkpoints are mixed up - insurance data appears in excavation fields, dates are in wrong columns, or data appears in completely wrong permits.

**Why it happens:**
The CSV has 15+ columns in Arabic that don't map 1:1 to permit fields. Column positions may vary between exports. Without explicit column mapping validation, data maps to wrong fields.

**How to avoid:**
1. Create explicit column mapping configuration:
```javascript
const COLUMN_MAP = {
  plotNumber: 'رقم القطعة',
  area: 'المنطقة', 
  clientName: 'الاسم',
  insurance_submit: 'التامينات.تقديم',
  insurance_receive: 'التامينات.استلام',
  // ... explicit mapping for all 15+ fields
};
```

2. Validate mapping before import with a preview:
```javascript
function validateMapping(csvHeaders, columnMap) {
  const missing = Object.keys(columnMap).filter(
    col => !csvHeaders.includes(columnMap[col])
  );
  if (missing.length) {
    throw new Error(`Missing columns: ${missing.join(', ')}`);
  }
}
```

**Warning signs:**
- Imported data appears in wrong columns
- Some permit fields always come up empty
- Import succeeds but dashboard shows garbage

**Phase to address:** Phase 1 (Bulk Import Feature) - must validate mapping before import runs

---

### Pitfall 6: Not Handling Empty/Partial CSV Values Correctly

**What goes wrong:**
Status checkpoints show as "undefined" or empty strings instead of blank. Date values show as NaN. Partial markers ("ت") are treated as errors.

**Why it happens:**
CSV cells for incomplete checkpoints are blank, not "not started". InstantDB stores these as empty strings, but the UI may render them as "undefined". Date columns may contain Arabic date formats that don't parse.

**How to avoid:**
1. Normalize values during import:
```javascript
function normalizeStatus(value) {
  if (!value || value.trim() === '') return null;  // blank = null
  if (value === 'ت') return 'partial';
  if (value === 'تم') return 'done';
  // Handle date formats
  if (isDateString(value)) return parseDate(value);
  return value;
}
```

2. Handle null/missing values in UI:
```jsx
// Never render undefined - always provide fallback
<span>{status || '-'}</span>
```

**Warning signs:**
- Dashboard shows "undefined" or "NaN" for some fields
- Empty fields after import even though CSV had data
- Partial markers displaying incorrectly

**Phase to address:** Phase 1 (Bulk Import) and Phase 2 (UI Rendering)

---

### Pitfall 7: Embedding Client Data Instead of Linking

**What goes wrong:**
When updating a client's address on one permit, other permits with the same client don't reflect the change. Client account statements show incorrect totals.

**Why it happens:**
Developers embed client name/address directly on the permit entity rather than creating a separate Client DocType and linking to it. This causes data duplication and inconsistency.

**How to avoid:**
Create a proper Client DocType and link:
```typescript
entities: {
  clients: i.entity({
    name: i.string().indexed(),
    // other client fields
  }),
  permits: i.entity({
    // permit-specific fields only
    plotNumber: i.string(),
  }),
},
links: {
  permitClient: {
    forward: { on: 'permits', has: 'one', label: 'client' },
    reverse: { on: 'clients', has: 'many', label: 'permits' },
  },
},
```

**Warning signs:**
- Same client name spelled differently across permits
- Client contact changes don't propagate
- Account statement calculations are wrong

**Phase to address:** Phase 1 (Schema Design) - Client must be a linked DocType, not embedded

---

### Pitfall 8: `update()` Upsert Behavior Creating Duplicates During Import

**What goes wrong:**
Re-running the CSV import creates duplicate permits instead of updating existing ones. The dashboard shows the same permit twice.

**Why it happens:**
InstantDB's `update()` acts as an upsert - if the entity doesn't exist, it creates it. If you generate a new `id()` for every import row, you get duplicates. Using `lookup` with a unique field (like plot number + area) prevents this.

**How to avoid:**
Use lookup for existing permits during re-import:
```javascript
// Check if permit exists by unique identifier
const existing = await db.query({
  permits: {
    $: { where: { 
      plotNumber: record.plotNumber,
      area: record.area 
    }},
  },
});

if (existing.permits.length > 0) {
  // Update existing
  await db.transact(
    db.tx.permits[existing.permits[0].id].merge(mappedData)
  );
} else {
  // Create new
  await db.transact(
    db.tx.permits[id()].create(mappedData)
  );
}
```

**Warning signs:**
- Duplicate permits after re-import
- Dashboard has multiple rows for same plot
- "Update" doesn't seem to work - only creates new

**Phase to address:** Phase 1 (Bulk Import Feature) - import must handle re-imports correctly

---

### Pitfall 9: Field-Level Permissions Not Restricting Manager Edits

**What goes wrong:**
Managers can somehow edit permits even though they should have read-only access. Status updates appear in the system with no way to track who made them.

**Why it happens:**
Default InstantDB permissions are open (`true`). Without explicit `update: "false"` for managers, or field-level rules, anyone can edit. Role checking with `auth.ref()` must be set up correctly.

**How to avoid:**
Set up explicit permission rules:
```json
{
  "permits": {
    "allow": {
      "view": "true",
      "create": "'employee' in auth.ref('$user.role')",
      "update": "'employee' in auth.ref('$user.role')",
      "delete": "'manager' in auth.ref('$user.role')"
    }
  },
  "$default": {
    "allow": { "$default": "false" }
  }
}
```

**Warning signs:**
- Managers can see edit buttons
- Changes happen without accountability
- Can't audit who updated what

**Phase to address:** Phase 1 (Auth & Permissions Setup) - must lock down defaults before shipping

---

### Pitfall 10: Nested Query Syntax Wrong for Related Entities

**What goes wrong:**
Dashboard shows permits but client names are missing or show as "[object Object]". The UI can't access linked data.

**Why it happens:**
InstantDB queries for related entities must nest the relation name. Developers use flat queries expecting joins to work automatically.

**How to avoid:**
Nest related entities in queries:
```javascript
// WRONG - client won't be fetched
const { permits } = db.useQuery({ permits: {} });

// CORRECT - client data is included
const { permits } = db.useQuery({ 
  permits: { client: {} } 
});
```

**Warning signs:**
- Related data shows as empty objects
- Client names don't appear in permit list
- Links appear broken in UI

**Phase to address:** Phase 2 (Dashboard & List Views) - must nest all relations

---

### Pitfall 11: Sorting on Non-Indexed Fields Causes Query Failures

**What goes wrong:**
Dashboard sorted by "submission date" throws an error. Permits can't be sorted by any field except `id`.

**Why it happens:**
InstantDB's `order` requires fields to be indexed. Using `order: { field: 'asc' }` on a non-indexed field fails.

**How to avoid:**
Index all sortable fields and use `order` not `orderBy`:
```javascript
// Schema
permits: i.entity({
  submissionDate: i.number().indexed(),  // timestamps are numbers
  status: i.string().indexed(),
}),

// Query
const { permits } = db.useQuery({
  permits: {
    $: { order: { submissionDate: 'desc' } }
  }
});
```

**Warning signs:**
- "Field not indexed" errors on dashboard
- Sorting dropdown doesn't work
- Only default order works

**Phase to address:** Phase 1 (Schema Setup) - all sortable fields must be indexed

---

### Pitfall 12: `or`/`and` Query Operators Used Without Arrays

**What goes wrong:**
Complex filters using `or` conditions return no results or throw errors. Simple filters work but compound ones fail.

**Why it happens:**
InstantDB's CEL operators `or` and `and` require arrays, not objects. Developers coming from SQL-style queries use the wrong syntax.

**How to avoid:**
Always use arrays for `or`/`and`:
```javascript
// WRONG
$: { where: { or: { status: 'pending', status: 'partial' } } }

// CORRECT  
$: { where: { or: [{ status: 'pending' }, { status: 'partial' }] } }
```

**Warning signs:**
- Filter combinations never work
- Errors in browser console
- Only single-condition filters work

**Phase to address:** Phase 2 (Dashboard Filters) - all compound filters must use array syntax

---

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Skip indexing "for now" | Faster schema setup | Query failures later, must rebuild | Never - index from start |
| One big transaction for import | Simpler code | Timeout failures | Never - always batch |
| Embed client in permit | Simpler initial schema | Data duplication, inconsistent updates | Only for throwaway MVP |
| Skip permission rules | Works for everyone | Security breach, no accountability | Never in production |
| Use `update()` instead of `merge()` | Familiar pattern | Data loss on partial updates | Never - always merge |
| Hardcode column positions | Quick CSV parse | Breaks when column order changes | Never - use explicit mapping |

---

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| CSV Import | Assuming column order is stable | Use header names for mapping, not positions |
| CSV Import | Not handling Arabic column names | Normalize headers to English keys on import |
| CSV Import | Re-import creates duplicates | Use lookup + upsert pattern |
| File Attachments | Storing URLs as strings | Use `$files` entities with proper links |
| Auth | Hardcoding role checks | Use `auth.ref('$user.role')` with `in` operator |

---

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Single large transaction | Browser freeze, timeout | Batch into groups of 100 | Imports over ~50 records |
| Missing indexes on filter fields | Slow queries, timeouts | Index all where/order fields | Any filtered list over 20 items |
| Fetching full entity with all links | Slow initial load | Use selective nested queries | Any dashboard load |
| No pagination | Memory issues | Use `limit` and `first` | Dashboard over 100 permits |

---

## Security Mistakes

| Mistake | Risk | Prevention |
|---------|------|------------|
| Default permissions open | Anyone can edit/delete | Set `$default: { allow: { "$default": "false" } }` |
| No role validation in create rules | Anyone can create employee accounts | Restrict signup to manager only |
| Field-level permissions not set | Sensitive fields viewable | Add field rules for email, phone |
| Client-side only permission checks | Bypassable via API | All rules server-enforced via InstantDB |

---

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| No loading states during import | User thinks it's frozen, clicks again | Progress bar with percentage |
| Status shows "undefined" | Confuses users, looks broken | Render null as "-" or empty badge |
| Edit form shows all 15+ fields at once | Overwhelming, easy to miss fields | Group by category (Insurance, Excavation, etc.) |
| No success confirmation after save | User unsure if update worked | Toast notification "Permit updated" |
| Search results don't highlight matches | Hard to find what you searched for | Highlight matching text |

---

## "Looks Done But Isn't" Checklist

- [ ] **Bulk Import:** Actually tested with 200+ row CSV, not just 5 rows
- [ ] **Bulk Import:** Verified re-imports don't create duplicates
- [ ] **Status Updates:** Tested updating ONE field doesn't wipe others
- [ ] **Permissions:** Verified managers truly cannot edit (tried it!)
- [ ] **Search:** Tested searching by partial client name (not exact match)
- [ ] **Dashboard:** Verified linked client data actually renders in list
- [ ] **Filters:** Tested compound filters (e.g., "Insurance pending" AND "Area X")
- [ ] **Sorting:** Tested sorting by date and status, not just plot number

---

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| Using update() instead of merge() | HIGH | Data already lost - must restore from backup or re-enter. Implement merge() going forward. |
| Missing indexes | MEDIUM | Add `.indexed()` to schema, push, re-index via admin script |
| Import created duplicates | MEDIUM | Admin query to find duplicates, delete extras, add unique constraint |
| Wrong permission rules | HIGH | Data may have been compromised - audit logs, review access, fix rules |
| CSV column mapping wrong | MEDIUM | Re-import with corrected mapping (after backing up existing) |

---

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| update() vs merge() | Phase 2: Status Updates | Test updating one field preserves all others |
| Missing indexes | Phase 1: Schema Setup | Try every query pattern before moving on |
| Transaction size limits | Phase 1: Bulk Import | Test with largest expected CSV file |
| data.ref() misuse | Phase 1: Permissions | Write permission tests for each role |
| CSV column mapping | Phase 1: Bulk Import | Import sample, verify all fields map correctly |
| Null/empty handling | Phase 1: Bulk Import | Import CSV with empty cells, verify rendering |
| Client embedding | Phase 1: Schema Design | Verify client changes propagate to all permits |
| Upsert duplicates | Phase 1: Bulk Import | Re-import same file, verify no duplicates |
| Manager edit access | Phase 1: Permissions | Login as manager, try to edit, confirm blocked |
| Nested query syntax | Phase 2: Dashboard | Verify client names appear in permit list |
| Non-indexed sort | Phase 1: Schema Setup | Test sorting by every field |
| or/and array syntax | Phase 2: Filters | Test every compound filter |

---

## Sources

- [InstantDB Common Mistakes](https://www.instantdb.com/docs/common-mistakes) - Official documentation on data.ref, update vs merge, queries, permissions
- [InstantDB Data Modeling](https://www.instantdb.com/docs/modeling-data.md) - Schema patterns, indexes, unique constraints
- [InstantDB Permissions & CEL](https://www.instantdb.com/docs/permissions) - Field-level permissions, role-based access
- [InstantDB InstaML](https://www.instantdb.com/docs/instaml) - Transaction syntax, merge() vs update()
- [InstantDB Backend/Admin SDK](https://www.instantdb.com/docs/backend) - Server-side import scripts
- PROJECT.md context - 15+ status checkpoints, CSV structure, role-based requirements

---
*Pitfalls research for: Engineering Office Permit Tracking System*
*Researched: 2026-04-12*
