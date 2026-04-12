# Engineering Office Tracking System

## What This Is

Centralized tracking system for an engineering office (مكتب هندسي) to manage excavation and device permits. Employees update permit status in the system; managers view dashboards and search without calling employees. Replaces manual WhatsApp/call updates.

## Core Value

Managers see permit status instantly without calling employees. Employees update once; everyone sees the truth.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] Employee can update permit status fields
- [ ] Manager can view all permit statuses in read-only dashboard
- [ ] Manager can search by client name or plot number
- [ ] Client linked to permits with file attachments (PDFs/photos)
- [ ] Account statement per client showing expense vs received
- [ ] Bulk CSV import with historical data option

### Out of Scope

- Email/push notifications — manual updates only
- Payment processing — tracking only
- Mobile app — desktop browser access
- WhatsApp integration

## Context

Engineering office workflow involves two permit types:

**Device Permit (رخص الجهاز)** — Equipment license tracking
**Excavation Permit (تصاريح الحفر)** — Excavation license tracking

Existing CSV data structure (from `رخص الجهاز شهر 3- 2026.csv` and `تصاريح الحفر شهر3 -2026.csv`):

Columns per permit:
- Plot number (رقم القطعة) + Area (المنطقة)
- Client name (الاسم)
- Supervision certificate steps (شهادة الاشراف): تقديم, استلام, تصدير(ايصال 335)
- Insurance (التامينات): تقديم, استلام, تاريخ التقديم, سداد الرسوم, تقديم, إيصال 1 معاينة, إيصال2 مقايسة
- Water meter (عداد المياة)
- Excavation permit (تصريح الحفر): تقديم, دفع الرسوم, تقديم
- Mining permit (تصريح التعدين): تقديم, دفع واستلام
- Financials: أجمالي المصروف, واصل للمكتب, المطلوب

Each permit has ~15-17 status checkpoints across multiple categories.
Status values: "تم" (done), "ت" (partial), dates, or blank (not done).

## Constraints

- **Tech Stack**: InstantDB — serverless, generous free tier, easy JSON-based data model
- **Team**: 1 developer (AI agent)
- **Timeline**: No pressure, simple scope
- **Data**: Bulk import from existing CSVs required (historical data optional)

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Use InstantDB | Serverless, generous free tier, JSON-based data model, easy for rapid dev | — Pending |
| Two DocTypes: Device Permit + Excavation Permit | Matches existing CSV structure, different workflows | — Pending |
| Client as central DocType | Links to both permit types, enables account statements | — Pending |
| Role-based: Employee (edit) + Manager (read) | Matches real workflow | — Pending |
| Checkbox-style status updates | Best practice for permit tracking — clear, fast | — Pending |
| Start empty, CSV import available | Easier testing, historical import optional | — Pending |
| Cloudflare R2 for file attachments | S3-compatible, permanent free tier (10GB, no egress fees), zero surprise bills | — Pending |

---

*Last updated: 2026-04-12 after initialization*