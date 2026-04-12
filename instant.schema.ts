// InstantDB Schema - Engineering Office Tracking System
// Defines Client, DevicePermit, and ExcavationPermit DocTypes

import { i } from '@instantdb/core';

const schema = i.schema({
  entities: {
    // User roles: employee (full access) or manager (read-only)
    // Role is set via extraFields during signup
    $users: i.entity({
      role: i.string().optional(),
    }),

    // Clients - central entity linking to permits
    // D-04: name, plotNumber (indexed), area (indexed), notes
    clients: i.entity({
      name: i.string(),
      plotNumber: i.string(),
      area: i.string(),
      notes: i.string(),
    }),

    // DevicePermit - Equipment license tracking (رخص الجهاز)
    // D-01: All checkpoint fields as strings
    // D-03: Values are "تم" (done), "ت" (partial), date string, or empty
    devicePermits: i.entity({
      clientId: i.string(),

      // Insurance (التامينات)
      insuranceSubmit: i.string(),
      insuranceReceive: i.string(),
      insuranceDate: i.string(),
      insurancePayment: i.string(),

      // Water meter (عداد المياة)
      waterMeterSubmit: i.string(),
      waterMeterPayment: i.string(),

      // Supervision certificate (شهادة الاشراف)
      supervisionSubmit: i.string(),
      supervisionReceive: i.string(),
      supervisionExport: i.string(),

      // Mining permit (تصريح التعدين)
      miningSubmit: i.string(),
      miningPayment: i.string(),

      // Financials
      totalExpense: i.string(),
      paidToOffice: i.string(),
      amountDue: i.string(),
    }),

    // ExcavationPermit - Excavation license tracking (تصاريح الحفر)
    // D-02: Fields: submission, feePayment, supervisionSubmit
    // D-03: Values are "تم" (done), "ت" (partial), date string, or empty
    excavationPermits: i.entity({
      clientId: i.string(),
      submission: i.string(),
      feePayment: i.string(),
      supervisionSubmit: i.string(),
    }),
  },
});

export type AppSchema = typeof schema;
export default schema;
