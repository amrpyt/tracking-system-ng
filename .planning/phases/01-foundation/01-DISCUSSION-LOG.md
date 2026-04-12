# Phase 1: Foundation - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-04-12
**Phase:** 01-foundation
**Areas discussed:** Permit checkpoint fields, CSV column mapping, Client schema

---

## Permit checkpoint fields

| Option | Description | Selected |
|--------|-------------|----------|
| Mirror existing CSV structure | Exact field names from `رخص الجهاز شهر 3- 2026.csv` and `تصاريح الحفر شهر3 -2026.csv` | ✓ |
| Simplified generic names | Generic like `statusA`, `statusB` | |
| Custom naming | User-specified field names | |

**User's choice:** Mirror existing CSV structure
**Notes:** User selected "Use best practices, show me result" — standard InstantDB patterns applied

---

## CSV column mapping

| Option | Description | Selected |
|--------|-------------|----------|
| Auto-detect + manual override | Fuzzy match headers, allow user to correct | ✓ |
| Pure manual mapping | User maps every column each time | |
| Fixed column order | Strict expected format | |

**User's choice:** Auto-detect + manual override
**Notes:** Aligns with IMPT-02 requirement

---

## Client schema completeness

| Option | Description | Selected |
|--------|-------------|----------|
| Basic fields only | name, plotNumber, area, notes | ✓ |
| Extended with computed fields | Basic + computed total permits, total expense | |
| Full audit fields | Basic + createdAt, updatedAt, createdBy | |

**User's choice:** Basic fields only
**Notes:** CLNT-01 + CLNT-02 scope; extended data can come in later phases

---

## Auth strategy

| Option | Description | Selected |
|--------|-------------|----------|
| InstantDB built-in email/password | Native auth, no external setup | ✓ |
| OAuth (Google/Apple) | Social login | |
| Magic link / passwordless | Email-only auth | |

**User's choice:** InstantDB built-in email/password
**Notes:** Matches PROJECT.md constraints — simplest setup

---

## Deferred Ideas

None — discussion stayed within phase scope.

---

*Discussion completed: 2026-04-12*