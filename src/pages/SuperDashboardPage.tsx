import { useEffect, useState, useMemo } from 'react';
import {
  FileText,
  ArrowUp,
  ArrowDown,
  Search,
  X,
  CheckCircle,
  Clock,
  MapPin,
  Loader2,
  Users,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import type {
  DevicePermitRecord,
  ExcavationPermitRecord,
  ClientRecord,
  UserRecord,
  UserRole,
} from '../lib/types';
// NOTE: HeroUI removed — using native HTML elements styled via index.css

interface SuperDashboardPageProps {
  onNavigate?: (path: string) => void;
}

type FilterType = 'all' | 'completed' | 'in_progress' | 'device' | 'excavation' | string;
type SortColumn = 'clientName' | 'type' | 'area' | 'status' | 'createdAt';
type SortDirection = 'asc' | 'desc';

interface UnifiedPermit {
  id: string;
  type: 'device' | 'excavation';
  clientName: string;
  plotNumber: string;
  area: string;
  status: 'مكتمل' | 'قيد العمل';
  createdAt: string;
  client_id: string;
}

function computeDeviceStatus(permit: DevicePermitRecord): 'مكتمل' | 'قيد العمل' {
  const checkpoints = [
    permit.insurance_submit,
    permit.supervision_submit,
    permit.mining_submit,
  ];
  return checkpoints.every((v) => v === 'yes') ? 'مكتمل' : 'قيد العمل';
}

function computeExcavationStatus(permit: ExcavationPermitRecord): 'مكتمل' | 'قيد العمل' {
  const checkpoints = [
    permit.submission,
    permit.fee_payment,
    permit.supervision_submit,
  ];
  return checkpoints.every((v) => v === 'yes') ? 'مكتمل' : 'قيد العمل';
}

function formatDate(dateStr?: string): string {
  if (!dateStr) return '—';
  try {
    return dateStr.split('T')[0];
  } catch {
    return dateStr;
  }
}

function getRoleLabel(role: string | undefined | null): string {
  if (role === 'employee') return 'موظف';
  if (role === 'manager') return 'مدير';
  if (role === 'admin') return 'مدير النظام';
  return 'غير محدد';
}

export function SuperDashboardPage({ onNavigate }: SuperDashboardPageProps) {

  const [devicePermits, setDevicePermits] = useState<DevicePermitRecord[]>([]);
  const [excavationPermits, setExcavationPermits] = useState<ExcavationPermitRecord[]>([]);
  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [changingUserId, setChangingUserId] = useState<string | null>(null);

  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortColumn, setSortColumn] = useState<SortColumn>('clientName');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  useEffect(() => {
    const fetchData = async () => {
      const [dpRes, epRes, cRes, uRes] = await Promise.all([
        supabase.from('device_permits').select('*'),
        supabase.from('excavation_permits').select('*'),
        supabase.from('clients').select('*'),
        supabase.from('profiles').select('*').order('created_at', { ascending: true }),
      ]);

      if (!dpRes.error) setDevicePermits(dpRes.data as DevicePermitRecord[]);
      if (!epRes.error) setExcavationPermits(epRes.data as ExcavationPermitRecord[]);
      if (!cRes.error) setClients(cRes.data as ClientRecord[]);
      if (!uRes.error) setUsers(uRes.data as UserRecord[]);
      setIsLoading(false);
    };

    fetchData();
  }, []);

  const clientMap = useMemo(() => {
    const map = new Map<string, ClientRecord>();
    clients.forEach((c) => map.set(c.id, c));
    return map;
  }, [clients]);

  const areaCounts = useMemo(() => {
    const counts = new Map<string, number>();
    clients.forEach((c) => {
      if (c.area) {
        counts.set(c.area, (counts.get(c.area) || 0) + 1);
      }
    });
    return counts;
  }, [clients]);

  const unifiedPermits = useMemo<UnifiedPermit[]>(() => {
    const deviceItems: UnifiedPermit[] = devicePermits.map((p) => {
      const client = clientMap.get(p.client_id);
      return {
        id: p.id,
        type: 'device',
        clientName: client?.name || '—',
        plotNumber: client?.plot_number || '—',
        area: client?.area || '—',
        status: computeDeviceStatus(p),
        createdAt: formatDate(p.created_at),
        client_id: p.client_id,
      };
    });

    const excavationItems: UnifiedPermit[] = excavationPermits.map((p) => {
      const client = clientMap.get(p.client_id);
      return {
        id: p.id,
        type: 'excavation',
        clientName: client?.name || '—',
        plotNumber: client?.plot_number || '—',
        area: client?.area || '—',
        status: computeExcavationStatus(p),
        createdAt: formatDate(p.created_at),
        client_id: p.client_id,
      };
    });

    return [...deviceItems, ...excavationItems];
  }, [devicePermits, excavationPermits, clientMap]);

  const stats = useMemo(() => {
    const total = unifiedPermits.length;
    const completed = unifiedPermits.filter((p) => p.status === 'مكتمل').length;
    const inProgress = unifiedPermits.filter((p) => p.status === 'قيد العمل').length;
    const deviceCount = devicePermits.length;
    const excavationCount = excavationPermits.length;

    // Recent permits (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentCount = unifiedPermits.filter((p) => {
      if (!p.createdAt) return false;
      return new Date(p.createdAt) >= sevenDaysAgo;
    }).length;

    return { total, completed, inProgress, deviceCount, excavationCount, recentCount };
  }, [unifiedPermits, devicePermits, excavationPermits]);

  const roleStats = useMemo(() => {
    const admin = users.filter((u) => u.role === 'admin').length;
    const manager = users.filter((u) => u.role === 'manager').length;
    const employee = users.filter((u) => u.role === 'employee').length;
    return { admin, manager, employee, total: users.length };
  }, [users]);

  const filteredPermits = useMemo(() => {
    let filtered = unifiedPermits;

    // Apply active stat filter
    if (activeFilter === 'completed') {
      filtered = filtered.filter((p) => p.status === 'مكتمل');
    } else if (activeFilter === 'in_progress') {
      filtered = filtered.filter((p) => p.status === 'قيد العمل');
    } else if (activeFilter === 'device') {
      filtered = filtered.filter((p) => p.type === 'device');
    } else if (activeFilter === 'excavation') {
      filtered = filtered.filter((p) => p.type === 'excavation');
    } else if (activeFilter !== 'all') {
      // It's an area filter
      filtered = filtered.filter((p) => p.area === activeFilter);
    }

    // Apply text search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.clientName.toLowerCase().includes(q) ||
          p.plotNumber.toLowerCase().includes(q)
      );
    }

    // Sort
    const sorted = [...filtered];
    sorted.sort((a, b) => {
      let cmp = 0;
      switch (sortColumn) {
        case 'clientName':
          cmp = a.clientName.localeCompare(b.clientName, 'ar');
          break;
        case 'type':
          cmp = a.type.localeCompare(b.type);
          break;
        case 'area':
          cmp = a.area.localeCompare(b.area, 'ar');
          break;
        case 'status':
          cmp = a.status.localeCompare(b.status, 'ar');
          break;
        case 'createdAt':
          cmp = (a.createdAt || '').localeCompare(b.createdAt || '');
          break;
      }
      return sortDirection === 'asc' ? cmp : -cmp;
    });

    return sorted;
  }, [unifiedPermits, activeFilter, searchQuery, sortColumn, sortDirection]);

  const handleSort = (column: SortColumn) => {
    if (sortColumn === column) {
      setSortDirection((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const handleStatClick = (filter: FilterType) => {
    setActiveFilter(filter);
  };

  const handleRowClick = (permit: UnifiedPermit) => {
    onNavigate?.(`/permits/${permit.type}/${permit.id}`);
  };

  const handleRoleChange = async (userId: string, newRole: UserRole) => {
    setChangingUserId(userId);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ role: newRole })
        .eq('id', userId);

      if (error) throw error;

      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
      );
    } catch (err) {
      console.error('Failed to update role:', err);
    } finally {
      setChangingUserId(null);
    }
  };

  const SortIcon = ({ column }: { column: SortColumn }) => {
    if (sortColumn !== column) return null;
    return sortDirection === 'asc' ? (
      <ArrowUp size={14} style={styles.sortIcon} />
    ) : (
      <ArrowDown size={14} style={styles.sortIcon} />
    );
  };

  const getFilterLabel = (): string => {
    if (activeFilter === 'all') return 'الكل';
    if (activeFilter === 'completed') return 'مكتمل';
    if (activeFilter === 'in_progress') return 'قيد العمل';
    if (activeFilter === 'device') return 'جهاز';
    if (activeFilter === 'excavation') return 'حفر';
    return activeFilter; // area name
  };

  if (isLoading) {
    return (
      <div style={styles.container}>
        <header className="page-header">
          <h1 className="page-title">لوحة التحكم الشاملة</h1>
        </header>
        <div style={styles.loadingContainer}>
          <Loader2 size={32} style={{ animation: 'spin 1s linear infinite', color: 'var(--amber)' }} />
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <header className="page-header">
        <h1 className="page-title">لوحة التحكم الشاملة</h1>
        <span style={styles.subtitle}>
          {activeFilter !== 'all'
            ? `مُصفى بـ: ${getFilterLabel()} — ${filteredPermits.length} تصريح`
            : `إجمالي التصاريح: ${stats.total}`}
        </span>
      </header>

      {/* Main Stats Cards */}
      <div style={styles.statsGrid}>
        <button
          style={{
            ...styles.statCard,
            ...(activeFilter === 'all' ? styles.statCardActive : {}),
          }}
          onClick={() => handleStatClick('all')}
        >
          <FileText size={24} style={styles.statIcon} />
          <span style={styles.statValue}>{stats.total}</span>
          <span style={styles.statLabel}>إجمالي التصاريح</span>
          <span style={styles.statDetail}>
            جهاز: {stats.deviceCount} | حفر: {stats.excavationCount}
          </span>
        </button>

        <button
          style={{
            ...styles.statCard,
            ...(activeFilter === 'completed' ? styles.statCardActive : {}),
          }}
          onClick={() => handleStatClick('completed')}
        >
          <CheckCircle size={24} style={{ ...styles.statIcon, color: 'var(--green)' }} />
          <span style={{ ...styles.statValue, color: 'var(--green)' }}>{stats.completed}</span>
          <span style={styles.statLabel}>مكتمل</span>
          <span style={styles.statDetail}>
            {stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0}% مكتمل
          </span>
        </button>

        <button
          style={{
            ...styles.statCard,
            ...(activeFilter === 'in_progress' ? styles.statCardActive : {}),
          }}
          onClick={() => handleStatClick('in_progress')}
        >
          <Clock size={24} style={{ ...styles.statIcon, color: 'var(--amber)' }} />
          <span style={{ ...styles.statValue, color: 'var(--amber)' }}>{stats.inProgress}</span>
          <span style={styles.statLabel}>قيد العمل</span>
          <span style={styles.statDetail}>
            {stats.total > 0 ? Math.round((stats.inProgress / stats.total) * 100) : 0}% قيد العمل
          </span>
        </button>

        <button
          style={{
            ...styles.statCard,
            ...styles.statCardArea,
            ...(activeFilter !== 'all' && activeFilter !== 'completed' && activeFilter !== 'in_progress' && activeFilter !== 'device' && activeFilter !== 'excavation' ? styles.statCardActive : {}),
          }}
          onClick={() => handleStatClick('all')}
        >
          <MapPin size={24} style={{ ...styles.statIcon, color: 'var(--accent)' }} />
          <span style={{ ...styles.statValue, color: 'var(--accent)' }}>{areaCounts.size}</span>
          <span style={styles.statLabel}>المناطق</span>
          <span style={styles.statDetail}>منطقة</span>
        </button>
      </div>

      {/* Type Filters */}
      <div className="filter-bar">
        <button
          className={`filter-chip${activeFilter === 'device' ? ' filter-chip--active' : ''}`}
          onClick={() => handleStatClick('device')}
        >
          جهاز ({stats.deviceCount})
        </button>
        <button
          className={`filter-chip${activeFilter === 'excavation' ? ' filter-chip--active' : ''}`}
          onClick={() => handleStatClick('excavation')}
        >
          حفر ({stats.excavationCount})
        </button>

        {Array.from(areaCounts.entries())
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5)
          .map(([area, count]) => (
            <button
              key={area}
              className={`filter-chip${activeFilter === area ? ' filter-chip--active' : ''}`}
              onClick={() => handleStatClick(area)}
            >
              {area} ({count})
            </button>
          ))}

        {areaCounts.size > 5 && (
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => {
              const areaSelect = document.getElementById('area-select-expand') as HTMLSelectElement;
              if (areaSelect) {
                const area = areaSelect.value;
                if (area) handleStatClick(area);
              }
            }}
          >
            مناطق أخرى...
          </button>
        )}
      </div>

      {/* Permit Table */}
      <main className="page-content" style={styles.tableSection}>
        <div style={styles.tableHeader}>
          <h2 style={styles.tableTitle}>التصاريح</h2>
          <div className="filter-search">
            <span className="filter-search-icon">
              <Search size={16} />
            </span>
            <input
              type="text"
              className="input"
              placeholder="بحث بالاسم أو رقم القطعة..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                style={styles.clearButton}
                onClick={() => setSearchQuery('')}
                aria-label="مسح البحث"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>

        {filteredPermits.length === 0 ? (
          <div className="empty-state">
            <FileText size={48} className="empty-state-icon" />
            <h2 className="empty-state-title">لا توجد تصاريح</h2>
            <p className="empty-state-body">
              {searchQuery ? 'لا توجد نتائج مطابقة للبحث.' : 'لم يتم إضافة أي تصاريح بعد.'}
            </p>
          </div>
        ) : (
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th} onClick={() => handleSort('clientName')}>
                    <span style={styles.thContent}>العميل <SortIcon column="clientName" /></span>
                  </th>
                  <th style={styles.th} onClick={() => handleSort('type')}>
                    <span style={styles.thContent}>النوع <SortIcon column="type" /></span>
                  </th>
                  <th style={styles.th} onClick={() => handleSort('area')}>
                    <span style={styles.thContent}>المنطقة <SortIcon column="area" /></span>
                  </th>
                  <th style={styles.th} onClick={() => handleSort('status')}>
                    <span style={styles.thContent}>الحالة <SortIcon column="status" /></span>
                  </th>
                  <th style={styles.th} onClick={() => handleSort('createdAt')} className="hide-mobile">
                    <span style={styles.thContent}>التاريخ <SortIcon column="createdAt" /></span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredPermits.map((permit, index) => (
                  <tr
                    key={`${permit.type}-${permit.id}`}
                    style={{
                      ...styles.tr,
                      ...(index % 2 === 1 ? styles.trOdd : {}),
                    }}
                    onClick={() => handleRowClick(permit)}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--amber-bg)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = index % 2 === 1 ? 'var(--stone-100)' : 'transparent';
                    }}
                  >
                    <td style={styles.td}>
                      <span style={styles.clientName}>{permit.clientName}</span>
                      <span style={styles.plotNumber}>{permit.plotNumber}</span>
                    </td>
                    <td style={styles.td}>
                      <span className={permit.type === 'device' ? 'badge badge-success' : 'badge badge-info'}>
                        {permit.type === 'device' ? 'جهاز' : 'حفر'}
                      </span>
                    </td>
                    <td style={styles.td}>{permit.area}</td>
                    <td style={styles.td}>
                      <span className={`badge ${permit.status === 'مكتمل' ? 'badge-success' : 'badge-warning'}`}>
                        {permit.status}
                      </span>
                    </td>
                    <td style={styles.td} className="hide-mobile">{permit.createdAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {/* Users Management Section */}
      <section style={styles.usersSection}>
        <div style={styles.usersSectionHeader}>
          <div style={styles.usersSectionTitle}>
            <Users size={20} />
            <h2>إدارة المستخدمين</h2>
          </div>
          <div style={styles.roleStatsRow}>
            <span className="badge badge-accent">مدير نظام: {roleStats.admin}</span>
            <span className="badge badge-success">مدير: {roleStats.manager}</span>
            <span className="badge badge-info">موظف: {roleStats.employee}</span>
            <span style={styles.totalUsers}>الإجمالي: {roleStats.total}</span>
          </div>
        </div>

        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>البريد الإلكتروني</th>
                <th style={styles.th}>الدور الحالي</th>
                <th style={styles.th}>تاريخ الإنشاء</th>
                <th style={styles.th}>تغيير الدور</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} style={styles.tr}>
                  <td style={styles.td}>{user.email || '-'}</td>
                  <td style={styles.td}>
                    <span className={`badge ${
                      user.role === 'admin' ? 'badge-accent' :
                      user.role === 'manager' ? 'badge-success' :
                      'badge-info'
                    }`}>
                      {getRoleLabel(user.role)}
                    </span>
                  </td>
                  <td style={styles.td}>
                    {user.created_at
                      ? new Date(user.created_at).toLocaleDateString('ar-EG', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })
                      : '-'}
                  </td>
                  <td style={styles.td}>
                    <select
                      className="input select"
                      style={styles.roleSelect}
                      value={user.role || ''}
                      onChange={(e) => handleRoleChange(user.id, e.target.value as UserRole)}
                      disabled={changingUserId === user.id}
                    >
                      <option value="employee">موظف</option>
                      <option value="manager">مدير</option>
                      <option value="admin">مدير النظام</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: '100vh',
    backgroundColor: 'var(--bg)',
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-4)',
    padding: 'var(--space-4)',
  },
  subtitle: {
    fontSize: 'var(--text-sm)',
    color: 'var(--text)',
  },
  loadingContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 'var(--space-12)',
    flex: 1,
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: 'var(--space-4)',
  },
  statCard: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 'var(--space-2)',
    padding: 'var(--space-6)',
    backgroundColor: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    cursor: 'pointer',
    transition: 'all var(--transition-fast)',
    textAlign: 'center',
    minWidth: '180px',
  },
  statCardActive: {
    borderColor: 'var(--amber)',
    boxShadow: '0 0 0 2px var(--amber-alpha)',
    backgroundColor: 'var(--amber-bg)',
  },
  statCardArea: {
    backgroundColor: 'var(--stone-50)',
  },
  statIcon: {
    color: 'var(--amber)',
    marginBottom: 'var(--space-1)',
  },
  statValue: {
    fontSize: 'var(--text-2xl)',
    fontWeight: 700,
    color: 'var(--amber)',
    lineHeight: 1,
  },
  statLabel: {
    fontSize: 'var(--text-sm)',
    fontWeight: 600,
    color: 'var(--text-h)',
  },
  statDetail: {
    fontSize: 'var(--text-xs)',
    color: 'var(--text)',
  },
  typeFilterRow: {
    display: 'flex',
    gap: 'var(--space-2)',
    flexWrap: 'wrap',
    alignItems: 'center',
    padding: 'var(--space-3)',
    backgroundColor: 'var(--surface)',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--border)',
  },
  tableSection: {
    backgroundColor: 'var(--surface)',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--border)',
    padding: 'var(--space-4)',
    flex: 1,
  },
  tableHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 'var(--space-4)',
    flexWrap: 'wrap',
    gap: 'var(--space-3)',
  },
  tableTitle: {
    fontSize: 'var(--text-lg)',
    fontWeight: 600,
    color: 'var(--text-h)',
    margin: 0,
  },
  searchContainer: {
    position: 'relative',
    maxWidth: '300px',
    flex: 1,
  },
  searchIcon: {
    position: 'absolute',
    right: '12px',
    top: '50%',
    transform: 'translateY(-50%)',
    color: 'var(--text-muted)',
    pointerEvents: 'none',
  },
  searchInput: {
    width: '100%',
    paddingRight: '40px',
    paddingLeft: '12px',
  },
  clearButton: {
    position: 'absolute',
    left: '8px',
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: 'var(--text-muted)',
    padding: '4px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '4px',
  },
  tableWrapper: {
    overflowX: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: 'var(--text-sm)',
  },
  th: {
    padding: 'var(--space-3) var(--space-4)',
    textAlign: 'right',
    fontWeight: 600,
    color: 'var(--stone-200)',
    backgroundColor: 'var(--stone-800)',
    borderBottom: '2px solid var(--stone-700)',
    cursor: 'pointer',
    userSelect: 'none',
    whiteSpace: 'nowrap',
  },
  thContent: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-2)',
  },
  sortIcon: {
    color: 'var(--amber)',
  },
  tr: {
    cursor: 'pointer',
    transition: 'background-color var(--transition-fast)',
  },
  trOdd: {
    backgroundColor: 'var(--stone-100)',
  },
  td: {
    padding: 'var(--space-3) var(--space-4)',
    borderBottom: '1px solid var(--border)',
    color: 'var(--text)',
    verticalAlign: 'middle',
  },
  clientName: {
    fontWeight: 500,
    color: 'var(--text-h)',
    display: 'block',
  },
  plotNumber: {
    fontSize: 'var(--text-xs)',
    color: 'var(--text-muted)',
  },
  usersSection: {
    backgroundColor: 'var(--surface)',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--border)',
    padding: 'var(--space-4)',
  },
  usersSectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 'var(--space-4)',
    flexWrap: 'wrap',
    gap: 'var(--space-3)',
  },
  usersSectionTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-2)',
    color: 'var(--text-h)',
  },
  usersSectionTitle_h2: {
    fontSize: 'var(--text-lg)',
    fontWeight: 600,
    margin: 0,
  },
  roleStatsRow: {
    display: 'flex',
    gap: 'var(--space-2)',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  totalUsers: {
    fontSize: 'var(--text-sm)',
    color: 'var(--text)',
    fontWeight: 500,
  },
  roleSelect: {
    minWidth: '130px',
    padding: 'var(--space-2) var(--space-3)',
    fontSize: 'var(--text-sm)',
  },
};

export default SuperDashboardPage;