<!-- GSD:project-start source:PROJECT.md -->
## Project

**Engineering Office Tracking System**

Centralized tracking system for an engineering office (مكتب هندسي) to manage excavation and device permits. Employees update permit status in the system; managers view dashboards and search without calling employees. Replaces manual WhatsApp/call updates.

**Core Value:** Managers see permit status instantly without calling employees. Employees update once; everyone sees the truth.

### Constraints

- **Tech Stack**: InstantDB — serverless, generous free tier, easy JSON-based data model
- **Team**: 1 developer (AI agent)
- **Timeline**: No pressure, simple scope
- **Data**: Bulk import from existing CSVs required (historical data optional)
<!-- GSD:project-end -->

<!-- GSD:stack-start source:research/STACK.md -->
## Technology Stack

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
# Create new InstantDB app (recommended starting point)
# Or add to existing project
# Dev dependencies for this project
## Schema Setup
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
- Use Next.js with `@instantdb/react`
- Add `{ fetchOpts: { next: { revalidate: 3600 } } }` for admin queries
- Because: InstantDB supports Next.js but it adds configuration complexity
- Use `@instantdb/core` directly (no dedicated SolidJS SDK yet)
- Because: Smaller bundle size, fine-grained reactivity, but fewer examples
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
### Role-Based Access Pattern
### Key InstantDB Patterns for This App
## Sources
- instantdb.com/docs — Official documentation (HIGH confidence)
- instantdb.com/docs/quickstart — Framework setup, CLI commands (HIGH confidence)
- instantdb.com/docs/auth — Authentication options (HIGH confidence)
- instantdb.com/docs/permissions — CEL-based permission rules (HIGH confidence)
- instantdb.com/docs/patterns — Best practices and architecture patterns (HIGH confidence)
- instantdb.com/docs/devtool — Devtool configuration (HIGH confidence)
- github.com/instantdb/instant — SDK structure, React/SolidJS/Svelte support (MEDIUM confidence)
- npmjs.com — Package versions could not be verified (403 restriction)
<!-- GSD:stack-end -->

<!-- GSD:conventions-start source:CONVENTIONS.md -->
## Conventions

Conventions not yet established. Will populate as patterns emerge during development.
<!-- GSD:conventions-end -->

<!-- GSD:architecture-start source:ARCHITECTURE.md -->
## Architecture

Architecture not yet mapped. Follow existing patterns found in the codebase.
<!-- GSD:architecture-end -->

<!-- GSD:skills-start source:skills/ -->
## Project Skills

| Skill | Description | Path |
|-------|-------------|------|
| instantdb | Build complete, functional apps with InstantDB as the backend. Use when creating React/vanilla JS or expo applications. Triggers on requests for building apps. | `.agents/skills/instantdb/SKILL.md` |
<!-- GSD:skills-end -->

<!-- GSD:workflow-start source:GSD defaults -->
## GSD Workflow Enforcement

Before using Edit, Write, or other file-changing tools, start work through a GSD command so planning artifacts and execution context stay in sync.

Use these entry points:
- `/gsd-quick` for small fixes, doc updates, and ad-hoc tasks
- `/gsd-debug` for investigation and bug fixing
- `/gsd-execute-phase` for planned phase work

Do not make direct repo edits outside a GSD workflow unless the user explicitly asks to bypass it.
<!-- GSD:workflow-end -->



<!-- GSD:profile-start -->
## Developer Profile

> Profile not yet configured. Run `/gsd-profile-user` to generate your developer profile.
> This section is managed by `generate-claude-profile` -- do not edit manually.
<!-- GSD:profile-end -->
