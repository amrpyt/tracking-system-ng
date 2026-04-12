# Stack Research

**Domain:** Permit tracking app on InstantDB
**Researched:** 2026-04-12
**Confidence:** MEDIUM

*Note: Confidence is MEDIUM because specific npm package version numbers could not be verified (npmjs.com returned 403). All other findings are sourced from official InstantDB documentation at instantdb.com.*

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| InstantDB | Cloud (free tier) | Serverless backend database | Serverless, generous free tier, JSON-based data model, real-time sync, built-in auth. Matches project constraints exactly. |
| `@instantdb/core` | Latest (npm) | Core database client | Required for all InstantDB apps; handles data sync, offline caching, querying |
| `@instantdb/react` | Latest (npm) | React SDK | Most mature SDK with `useQuery`, `useTransact` hooks; best documentation and examples |
| React | 18.x | Frontend framework | Standard for InstantDB; dedicated SDK support; largest community |
| TypeScript | 5.x | Type safety | Recommended for all InstantDB projects; schema is TypeScript-based |
| Vite | 5.x | Build tool | Fast dev server; recommended by InstantDB for React apps; used in `create-instant-app` |
| `instant-cli` | Latest (npx) | Schema deployment | `npx instant-cli push schema` to deploy schema; `npx instant-cli push perms` for permissions |

### Supporting Libraries

| Library | Purpose | When to Use |
|---------|---------|-------------|
| `@instantdb/devtool` | Built-in dev companion | Development-only data exploration and query testing |
| `papaparse` | CSV parsing | Bulk CSV import feature (required for this project) |
| `@tanstack/react-table` | Data tables | Manager dashboard with sorting, filtering; optional but recommended |
| `react-hook-form` | Form management | Employee permit status updates; handles validation |
| `zod` | Schema validation | Validate CSV imports and form data |
| `clsx` | Conditional classes | UI state styling for status checkmarks |

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| InstantDB Devtool | Visual schema explorer | Built into app in dev mode; `ctrl+shift+0` toggle |
| InstantDB Dashboard | App management | https://instantdb.com/dash - manage app, view data, configure auth |
| VS Code | IDE | Use with TypeScript; InstantDB schema is `.ts` files |

## Installation

```bash
# Create new InstantDB app (recommended starting point)
npx create-instant-app my-permit-tracker

# Or add to existing project
npm install @instantdb/core @instantdb/react

# Dev dependencies for this project
npm install -D typescript @types/react @types/papaparse
npm install papaparse react-hook-form zod clsx @tanstack/react-table
```

## Schema Setup

InstantDB uses a TypeScript schema file (`instant.schema.ts`):

```typescript
import { i } from '@instantdb/core';

const schema = i.schema({
  version: 1,
  lists: {
    // Client is central - links to permits
    clients: {
      // ... fields
    },
    // Device permits
    devicePermits: {
      // ... fields with relationships to clients
    },
    // Excavation permits  
    excavationPermits: {
      // ... fields with relationships to clients
    },
  },
});

export type _Schema = typeof schema;
```

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| React | SolidJS | Smaller bundle, fine-grained reactivity; less InstantDB documentation |
| React | Svelte | Simpler syntax; newer InstantDB integration, fewer examples |
| Vite | Next.js | When SSR is needed; InstantDB supports Next.js but adds complexity |
| Magic codes | OAuth providers | When Google/Apple sign-in is required |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| Firebase | Different model; no CEL permissions; more complex setup | InstantDB (matches constraints) |
| Supabase | Requires self-hosting or paid tier; row-level security is complex | InstantDB (serverless, free tier) |
| PocketBase | Self-hosted required; different permission model | InstantDB (true serverless) |
| plain REST API + PostgreSQL | More setup, no real-time, more boilerplate | InstantDB (serverless + real-time) |

## Stack Patterns by Variant

**If you need SSR (Server-Side Rendering):**
- Use Next.js with `@instantdb/react`
- Add `{ fetchOpts: { next: { revalidate: 3600 } } }` for admin queries
- Because: InstantDB supports Next.js but it adds configuration complexity

**If you prefer SolidJS:**
- Use `@instantdb/core` directly (no dedicated SolidJS SDK yet)
- Because: Smaller bundle size, fine-grained reactivity, but fewer examples

**If you prefer Svelte:**
- Use `@instantdb/core` directly
- Because: Simpler syntax, but newer InstantDB integration

## Version Compatibility

| Package | Compatible With | Notes |
|-----------|-----------------|-------|
| `@instantdb/react` | React 18.x | Works with React 17 also; TypeScript recommended |
| `@instantdb/core` | Any JS framework | Vanilla JS option; framework-agnostic |
| `instant-cli` | Node 18+ | Required for schema deployment |

## InstantDB Architecture for This Project

### Data Model Pattern

```
clients (central DocType)
  |
  +-- devicePermits (linked by clientId)
  +-- excavationPermits (linked by clientId)
```

### Role-Based Access Pattern

Employees: Can update permit status fields
Managers: Read-only dashboard access

Implemented via InstantDB permissions:
```json
{
  "devicePermits": {
    "allow": {
      "view": "auth.id != null",
      "update": "isEmployee"
    },
    "bind": {
      "isEmployee": "auth.id != null"
    }
  }
}
```

### Key InstantDB Patterns for This App

1. **`useQuery`** - Fetch permits with filters (by client name, plot number, status)
2. **`useTransact`** - Update permit status fields optimistically
3. **Relationships** - Link permits to clients via `clientId` attribute
4. **Offline support** - IndexedDB caching by default; employees can update offline
5. **Real-time sync** - Manager dashboard updates instantly when employees update

## Sources

- instantdb.com/docs — Official documentation (HIGH confidence)
- instantdb.com/docs/quickstart — Framework setup, CLI commands (HIGH confidence)
- instantdb.com/docs/auth — Authentication options (HIGH confidence)
- instantdb.com/docs/permissions — CEL-based permission rules (HIGH confidence)
- instantdb.com/docs/patterns — Best practices and architecture patterns (HIGH confidence)
- instantdb.com/docs/devtool — Devtool configuration (HIGH confidence)
- github.com/instantdb/instant — SDK structure, React/SolidJS/Svelte support (MEDIUM confidence)
- npmjs.com — Package versions could not be verified (403 restriction)

---
*Stack research for: permit tracking app on InstantDB*
*Researched: 2026-04-12*
