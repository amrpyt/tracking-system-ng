// InstantDB CEL Permissions - Engineering Office Tracking System
// Role-based access: employee (full access) vs manager (read-only)

export default {
  $users: {
    allow: {
      view: 'auth.id != null',
      create: 'auth.id != null',
      update: "'admin' in auth.ref('$user.role.type')",
    },
  },
  clients: {
    allow: {
      view: 'true',
      create: "'employee' in auth.ref('$user.role.type')",
      update: "'employee' in auth.ref('$user.role.type')",
      delete: "'employee' in auth.ref('$user.role.type')",
    },
  },
  devicePermits: {
    allow: {
      view: 'true',
      create: "'employee' in auth.ref('$user.role.type')",
      update: "'employee' in auth.ref('$user.role.type')",
      delete: "'employee' in auth.ref('$user.role.type')",
    },
  },
  excavationPermits: {
    allow: {
      view: 'true',
      create: "'employee' in auth.ref('$user.role.type')",
      update: "'employee' in auth.ref('$user.role.type')",
      delete: "'employee' in auth.ref('$user.role.type')",
    },
  },
};