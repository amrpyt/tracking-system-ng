// InstantDB CEL Permissions - Engineering Office Tracking System
// Role-based access: employee (full access) vs manager (read-only)

import { i } from '@instantdb/core';

type PermissionContext = {
  auth: {
    id: string | null;
    ref: (path: string) => Array<unknown>;
  };
  data: {
    ref: (path: string) => Array<unknown>;
  };
};

const schema = i.schema({
  entities: {
    $users: i.entity({
      role: i.string().optional(),
    }),
    clients: i.entity({
      name: i.string(),
      plotNumber: i.string(),
      area: i.string(),
      notes: i.string(),
    }),
    devicePermits: i.entity({
      clientId: i.string(),
      insuranceSubmit: i.string(),
      insuranceReceive: i.string(),
      insuranceDate: i.string(),
      insurancePayment: i.string(),
      waterMeterSubmit: i.string(),
      waterMeterPayment: i.string(),
      supervisionSubmit: i.string(),
      supervisionReceive: i.string(),
      supervisionExport: i.string(),
      miningSubmit: i.string(),
      miningPayment: i.string(),
      totalExpense: i.string(),
      paidToOffice: i.string(),
      amountDue: i.string(),
    }),
    excavationPermits: i.entity({
      clientId: i.string(),
      submission: i.string(),
      feePayment: i.string(),
      supervisionSubmit: i.string(),
    }),
  },
});

// CEL Permissions
// Uses auth.ref('$user.role.type') pattern per InstantDB SKILL guidelines
// 'employee' in auth.ref means employee has full access
// Manager role (not in rule) has read-only access by exclusion

const perms = i.permissions({
  $users: {
    view: (ctx: PermissionContext) => ctx.auth.id != null,
    create: (ctx: PermissionContext) => ctx.auth.id != null,
    update: (ctx: PermissionContext) => ctx.auth.id != null,
  },
  clients: {
    view: () => true,
    create: (ctx: PermissionContext) => 'employee' in ctx.auth.ref('$user.role.type'),
    update: (ctx: PermissionContext) => 'employee' in ctx.auth.ref('$user.role.type'),
    delete: (ctx: PermissionContext) => 'employee' in ctx.auth.ref('$user.role.type'),
  },
  devicePermits: {
    view: () => true,
    create: (ctx: PermissionContext) => 'employee' in ctx.auth.ref('$user.role.type'),
    update: (ctx: PermissionContext) => 'employee' in ctx.auth.ref('$user.role.type'),
    delete: (ctx: PermissionContext) => 'employee' in ctx.auth.ref('$user.role.type'),
  },
  excavationPermits: {
    view: () => true,
    create: (ctx: PermissionContext) => 'employee' in ctx.auth.ref('$user.role.type'),
    update: (ctx: PermissionContext) => 'employee' in ctx.auth.ref('$user.role.type'),
    delete: (ctx: PermissionContext) => 'employee' in ctx.auth.ref('$user.role.type'),
  },
});

export { schema, perms };
export default perms;
