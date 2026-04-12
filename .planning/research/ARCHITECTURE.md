# Architecture Research

**Domain:** Permit Tracking System (Engineering Office)
**Researched:** 2026-04-12
**Confidence:** MEDIUM

## InstantDB Architecture Overview

InstantDB is a client-side database (Modern Firebase) with built-in queries, transactions, auth, permissions, storage, real-time, and offline support. It structures apps around **namespaces** (data containers), **attributes** (properties), and **links** (relationships).

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend App                          │
│  ┌──────────────────────────────────────────────────────┐  │
│  │                   React Components                     │  │
│  │   (useQuery hooks read, transact writes)              │  │
│  └──────────────────────────────────────────────────────┘  │
│                            │                                 │
│                            ▼                                 │
│  ┌──────────────────────────────────────────────────────┐  │
│  │                  InstantDB Client                      │  │
│  │   - Local cache with offline support                  │  │
│  │   - Real-time subscriptions                           │  │
│  │   - Query engine with InstaQL                         │  │
│  └──────────────────────────────────────────────────────┘  │
│                            │                                 │
│              ┌─────────────┴─────────────┐                 │
│              │                           │                 │
│              ▼                           ▼                 │
│  ┌───────────────────────┐   ┌───────────────────────┐    │
│  │   InstantDB Backend    │   │     InstantDB Auth    │    │
│  │   (query/execute)      │   │     (users/roles)     │    │
│  └───────────────────────┘   └───────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

## Component Responsibilities

| Component | Responsibility | Implementation |
|-----------|----------------|----------------|
| `instant.schema.ts` | Define entities, attributes, links | Schema-as-code, pushed via CLI |
| `instant.perms.ts` | Control read/write access by role | CEL-based rules, pushed via CLI |
| `db.useQuery()` | Subscribe to data changes reactively | InstaQL queries in React components |
| `db.transact()` | Write data atomically | InstaML mutations in event handlers |
| File storage | Upload files, link to entities | `db.storage.uploadFile()` + `$files` entity |

## Recommended Project Structure

```
src/
├── lib/
│   ├── db.ts                 # InstantDB client singleton
│   └── permissions.ts        # Permission helper functions
├── components/
│   ├── permits/              # Permit-specific components
│   │   ├── DevicePermitForm.tsx
│   │   ├── ExcavationPermitForm.tsx
│   │   └── PermitStatusBadge.tsx
│   ├── clients/              # Client-specific components
│   │   ├── ClientSearch.tsx
│   │   └── ClientDetail.tsx
│   ├── dashboard/            # Dashboard components
│   │   └── ManagerDashboard.tsx
│   └── shared/               # Shared UI components
│       ├── DataTable.tsx
│       └── ImportButton.tsx
├── hooks/
│   ├── usePermits.ts          # Permit query/mutation hooks
│   ├── useClients.ts          # Client query hooks
│   └── useAuth.ts             # Auth state hook
├── instant/
│   ├── schema.ts             # Data model definition
│   └── perms.ts              # Access control rules
├── pages/
│   ├── index.tsx             # Redirect based on role
│   ├── permits/
│   │   ├── index.tsx         # Permit list view
│   │   └── [id].tsx          # Permit detail/edit
│   └── clients/
│       └── [id].tsx          # Client detail with account statement
└── utils/
    ├── csvParser.ts          # CSV import logic
    └── formatters.ts         # Date/number formatting
```

### Structure Rationale

- **`instant/`**: Schema and permissions are co-located, pushed together via CLI
- **`lib/`**: Client singleton avoids multiple connections (Instant maintains one per appId)
- **`hooks/`**: Encapsulate InstaQL queries with role-based filtering logic
- **`components/permits/`**: Two permit types have parallel structure but different fields
- **`utils/`**: CSV parsing is separate from UI (complex parsing logic, easy to test)

## Architectural Patterns

### Pattern 1: Centralized Client Singleton

**What:** Export a single `db` instance from `lib/db.ts` and import throughout the app.

**When:** Always. This is InstantDB's recommended pattern.

**Trade-offs:**
- Pro: One connection, automatic deduplication, shared cache
- Pro: TypeScript types flow from schema automatically
- Con: Must use absolute paths or path aliases to import correctly

**Example:**
```typescript
// lib/db.ts
import { init } from '@instantdb/react';
import schema from '@/instant/schema';

const clientDb = init({ appId: process.env.NEXT_PUBLIC_INSTANT_APP_ID, schema });
export default clientDb;

// components/PermitList.tsx
import clientDb from '@/lib/db';
const { data } = clientDb.useQuery({ permits: {} });
```

### Pattern 2: Parallel Entity Structure

**What:** DevicePermit and ExcavationPermit share the same component pattern but have different attribute sets.

**When:** When two entities have identical UI patterns but different data fields.

**Trade-offs:**
- Pro: Reuse component logic, consistent UX
- Pro: Easy to add a third permit type later
- Con: Need to handle attribute differences in forms

**Example:**
```typescript
// Two schemas with parallel structure
const devicePermits = schema.define({
  attrs: {
    plotNumber: i.string().indexed(),
    area: i.string(),
    supervision: i.json(),  // { تقديم: "تم", استلام: "", تصدير: "" }
    insurance: i.json(),
    waterMeter: i.string(),
    financials: i.json(),   // { total: number, paid: number, outstanding: number }
    createdAt: i.number(),
    updatedAt: i.number(),
  },
  links: {
    client: { on: 'clients', has: 'many' },
  }
});

const excavationPermits = schema.define({
  attrs: {
    plotNumber: i.string().indexed(),
    area: i.string(),
    excavationPermit: i.json(),  // { تقديم: "", دفع: "", تقديم: "" }
    miningPermit: i.json(),       // { تقديم: "", دفع: "" }
    financials: i.json(),
    createdAt: i.number(),
    updatedAt: i.number(),
  },
  links: {
    client: { on: 'clients', has: 'many' },
  }
});
```

### Pattern 3: Client as Central Entity with Linked Permits

**What:** Client is the parent entity; permits link to it. Enables account statements across permit types.

**When:** When entities naturally belong to a central entity (like permits belonging to clients).

**Trade-offs:**
- Pro: Easy to query all permits for a client
- Pro: Account statement aggregation is straightforward
- Con: Querying across permit types requires two queries or union logic

**Example:**
```typescript
// Schema links
links: {
  client: { forward: { on: 'permits', has: 'one', label: 'client' },
            reverse: { on: 'clients', has: 'many', label: 'permits' } }
}

// Query all permits for a client
const { data } = db.useQuery({
  clients: {
    $: { where: { id: clientId } },
    permits: {}  // fetches linked permits
  }
});
```

### Pattern 4: Role-Based Permission Gates

**What:** UI renders edit controls only for employees; managers see read-only views. Permissions enforce access on backend.

**When:** When different user roles need different access levels.

**Trade-offs:**
- Pro: Clear UX separation between roles
- Pro: Backend permissions protect against API abuse
- Con: Need to test both roles during development

**Example:**
```typescript
// instant/perms.ts
{
  $users: {
    allow: {
      view: "true",
      update: "'employee' in auth.ref('$user.role.type')",
      create: "'employee' in auth.ref('$user.role.type')"
    },
    fields: {
      role: "auth.id == data.id"
    }
  },
  devicePermits: {
    allow: {
      view: "true",
      update: "'employee' in auth.ref('$user.role.type')"
    }
  }
}
```

### Pattern 5: JSON Status Fields for Flexible Checkpoints

**What:** Use `i.json()` attributes for semi-structured status data. Each category (supervision, insurance) is an object with multiple checkpoint keys.

**When:** When entity has many optional fields that form logical groups.

**Trade-offs:**
- Pro: Flexible, matches Arabic CSV structure directly
- Pro: Easy to add new checkpoint without schema change
- Con: Cannot query nested properties directly (must fetch and filter in JS)
- Con: No type safety on JSON contents

**Example:**
```typescript
attrs: {
  supervision: i.json(),  // { "تقديم": "تم", "استلام": "", "تصدير(ايصال 335)": "2026-03-15" }
  insurance: i.json(),    // { "تقديم": "تم", "استلام": "", "تاريخ التقديم": "", "سداد الرسوم": "", ... }
}
```

## Data Flow

### Permit Status Update Flow

```
Employee clicks checkbox
    ↓
React onChange handler
    ↓
Construct InstaML mutation (db.tx.permits[permitId].update({ ... }))
    ↓
db.transact() sends to InstantDB
    ↓
InstantDB validates against perms.ts
    ↓
On success: local cache updates, UI re-renders
On failure: error toast, rollback
```

### Manager Search Flow

```
Manager types in search box
    ↓
Debounced query (300ms)
    ↓
db.useQuery() with $ilike filter on clientName or plotNumber
    ↓
InstantDB returns matching permits
    ↓
UI renders filtered list
```

### CSV Import Flow

```
User selects CSV file
    ↓
File parsed in browser (Papa Parse or similar)
    ↓
Map CSV columns to permit attributes
    ↓
Batch transactions (100 records each) via db.transact()
    ↓
Progress indicator shows import status
    ↓
On complete: refresh query, show summary
```

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|-------------------------|
| 0-50 permits/day | Single app, no optimization needed |
| 50-500 permits/day | Add indexes on frequently queried fields (plotNumber, clientName, status) |
| 500+ permits/day | Consider query pagination, reduce real-time subscriptions |

### Scaling Priorities

1. **First bottleneck:** Large permit list renders slowly. **Fix:** Use pagination with `limit`/`offset` or cursor-based `first`/`after`.
2. **Second bottleneck:** CSV imports timeout. **Fix:** Batch into smaller transactions (50-100 records), show progress.
3. **Third bottleneck:** Search becomes slow. **Fix:** Add indexes on search fields, consider frontend filtering for small result sets.

## Anti-Patterns

### Anti-Pattern 1: Storing File URLs as String Attributes

**What people do:** Store image URLs as `imageUrl: i.string()` on the entity.

**Why it's wrong:** URLs become stale, no access control on files, breaks InstantDB's storage pattern.

**Do this instead:** Use `$files` entity with `db.storage.uploadFile()` and link files to entities via schema links.

### Anti-Pattern 2: Schema Changes Without Admin Script

**What people do:** Add new required attribute, push schema, existing records break.

**Why it's wrong:** New entities with missing required fields fail writes.

**Do this instead:** Before adding required attributes, run admin script to backfill defaults for existing records.

### Anti-Pattern 3: Complex Nested Queries for Simple Lookups

**What people do:** Query through multiple link levels to find a simple value.

**Why it's wrong:** Deep nesting impacts performance and query limits.

**Do this instead:** Add redundant indexed attribute (e.g., `clientId` on permit) for direct lookup.

### Anti-Pattern 4: Not Using Indexes on Filter Fields

**What people do:** Filter on non-indexed fields, get runtime errors.

**Why it's wrong:** InstantDB requires indexes for `where` filters and `order`.

**Do this instead:** Always index fields used in filtering: `plotNumber: i.string().indexed()`.

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| CSV Import | Browser-side parsing with Papa Parse | Map columns to schema attrs, batch transact |
| File Upload | `db.storage.uploadFile()` | Auto-creates `$files` entity, link to permit |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| Employee UI ↔ Manager UI | Shared components, role-based rendering | Same routes, different permissions |
| CSV Import ↔ Database | `db.transact()` via Admin SDK | Runs client-side or in admin script |
| Client ↔ Permits | Bi-directional links | Query either direction via links |

## Build Order Implications

The architecture suggests this implementation order:

1. **Schema first** (`instant.schema.ts`) -- Define entities before UI
2. **Client singleton** (`lib/db.ts`) -- Foundation for all components
3. **Auth + permissions** -- Role-based access gates entire app
4. **Client entity + list view** -- Simplest entity to validate patterns
5. **Permit entities** -- More complex, benefit from learned patterns
6. **Forms with JSON status fields** -- Allow flexible checkpoint data
7. **CSV import** -- Uses schema, builds on entity understanding
8. **Dashboard aggregations** -- Account statements, search

## Sources

- [InstantDB Core Concepts](https://www.instantdb.com/docs/core-concepts) - Namespaces, attributes, links architecture
- [Modeling Data](https://www.instantdb.com/docs/modeling-data.md) - Schema structure, relationship patterns
- [InstaML](https://www.instantdb.com/docs/instaml.md) - Mutation language, transactions
- [InstaQL](https://www.instantdb.com/docs/instaql.md) - Query patterns, filtering, pagination
- [Patterns](https://www.instantdb.com/docs/patterns.md) - Architectural patterns, permissions
- [Init Docs](https://www.instantdb.com/docs/init.md) - SDK setup, client configuration
- [Skill File](D:/Busniss/Tracking System for NG-Mohamed Version 2/.agents/skills/instantdb/SKILL.md) - Internal patterns and guidelines

---
*Architecture research for: Permit Tracking System (Engineering Office)*
*Researched: 2026-04-12*