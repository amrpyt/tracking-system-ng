import { useEffect, useState, useMemo } from 'react';
import { FileText, ArrowUp, ArrowDown, Search, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { DevicePermitRecord, ExcavationPermitRecord, ClientRecord } from '../lib/types';
import { Button, Input, Select, ListBox, Progress } from '@heroui/react';

interface DashboardPageProps {
  onNavigate?: (path: string) => void;
}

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
  const allYes = checkpoints.every((v) => v === 'yes');
  return allYes ? 'مكتمل' : 'قيد العمل';
}

function computeExcavationStatus(permit: ExcavationPermitRecord): 'مكتمل' | 'قيد العمل' {
  const checkpoints = [
    permit.submission,
    permit.fee_payment,
    permit.supervision_submit,
  ];
  const allYes = checkpoints.every((v) => v === 'yes');
  return allYes ? 'مكتمل' : 'قيد العمل';
}

function formatDate(dateStr?: string): string {
  if (!dateStr) return '—';
  try {
    return dateStr.split('T')[0];
  } catch {
    return dateStr;
  }
}

export function DashboardPage({ onNavigate }: DashboardPageProps) {
  const [devicePermits, setDevicePermits] = useState<DevicePermitRecord[]>([]);
  const [excavationPermits, setExcavationPermits] = useState<ExcavationPermitRecord[]>([]);
  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sortColumn, setSortColumn] = useState<SortColumn>('clientName');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'device' | 'excavation'>('all');
  const [areaFilter, setAreaFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'completed' | 'in_progress'>('all');
  const PAGE_SIZE = 25;
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const fetchData = async () => {
      const [dpRes, epRes, cRes] = await Promise.all([
        supabase.from('device_permits').select('*'),
        supabase.from('excavation_permits').select('*'),
        supabase.from('clients').select('*'),
      ]);

      if (!dpRes.error) setDevicePermits(dpRes.data as DevicePermitRecord[]);
      if (!epRes.error) setExcavationPermits(epRes.data as ExcavationPermitRecord[]);
      if (!cRes.error) setClients(cRes.data as ClientRecord[]);
      setIsLoading(false);
    };

    fetchData();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, typeFilter, areaFilter, statusFilter]);

  const clientMap = useMemo(() => {
    const map = new Map<string, ClientRecord>();
    clients.forEach((c) => map.set(c.id, c));
    return map;
  }, [clients]);

  const distinctAreas = useMemo(() => {
    const areas = new Set<string>();
    clients.forEach((c) => { if (c.area) areas.add(c.area); });
    return Array.from(areas).sort((a, b) => a.localeCompare(b, 'ar'));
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

  const filteredPermits = useMemo(() => {
    let filtered = unifiedPermits;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.clientName.toLowerCase().includes(q) ||
          p.plotNumber.toLowerCase().includes(q)
      );
    }
    if (typeFilter !== 'all') {
      filtered = filtered.filter((p) => p.type === typeFilter);
    }
    if (areaFilter !== 'all') {
      filtered = filtered.filter((p) => p.area === areaFilter);
    }
    if (statusFilter !== 'all') {
      filtered = filtered.filter((p) =>
        statusFilter === 'completed'
          ? p.status === 'مكتمل'
          : p.status === 'قيد العمل'
      );
    }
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
  }, [unifiedPermits, searchQuery, typeFilter, areaFilter, statusFilter, sortColumn, sortDirection]);

  const paginatedPermits = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredPermits.slice(start, start + PAGE_SIZE);
  }, [filteredPermits, currentPage]);

  const totalPages = Math.ceil(filteredPermits.length / PAGE_SIZE);

  const handleSort = (column: SortColumn) => {
    if (sortColumn === column) {
      setSortDirection((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const navigateTo = (path: string) => {
    onNavigate?.(path);
  };

  const handleRowClick = (permit: UnifiedPermit) => {
    const path = `/permits/${permit.type}/${permit.id}`;
    navigateTo(path);
  };

  const deviceCount = devicePermits.length;
  const excavationCount = excavationPermits.length;
  const totalCount = deviceCount + excavationCount;

  const deviceFilteredCount = useMemo(
    () => unifiedPermits.filter((p) => p.type === 'device').length,
    [unifiedPermits]
  );
  const excavationFilteredCount = useMemo(
    () => unifiedPermits.filter((p) => p.type === 'excavation').length,
    [unifiedPermits]
  );
  const completedCount = useMemo(
    () => unifiedPermits.filter((p) => p.status === 'مكتمل').length,
    [unifiedPermits]
  );
  const inProgressCount = useMemo(
    () => unifiedPermits.filter((p) => p.status === 'قيد العمل').length,
    [unifiedPermits]
  );

  const insuranceProgress = useMemo(() => {
    if (devicePermits.length === 0) return { percent: 0, complete: 0, total: 0 };
    const complete = devicePermits.filter(p =>
      p.insurance_submit === 'yes' &&
      p.insurance_receive === 'yes' &&
      p.insurance_payment === 'yes'
    ).length;
    return { percent: Math.round((complete / devicePermits.length) * 100), complete, total: devicePermits.length };
  }, [devicePermits]);

  const excavationProgress = useMemo(() => {
    if (excavationPermits.length === 0) return { percent: 0, complete: 0, total: 0 };
    const complete = excavationPermits.filter(p =>
      p.submission === 'yes' && p.fee_payment === 'yes'
    ).length;
    return { percent: Math.round((complete / excavationPermits.length) * 100), complete, total: excavationPermits.length };
  }, [excavationPermits]);

  const supervisionProgress = useMemo(() => {
    const total = devicePermits.length + excavationPermits.length;
    if (total === 0) return { percent: 0, complete: 0, total: 0 };
    const deviceComplete = devicePermits.filter(p =>
      p.supervision_submit === 'yes' &&
      p.supervision_receive === 'yes' &&
      p.supervision_export === 'yes'
    ).length;
    const excavationComplete = excavationPermits.filter(p =>
      p.supervision_submit === 'yes'
    ).length;
    return { percent: Math.round(((deviceComplete + excavationComplete) / total) * 100), complete: deviceComplete + excavationComplete, total };
  }, [devicePermits, excavationPermits]);

  const SortIcon = ({ column }: { column: SortColumn }) => {
    if (sortColumn !== column) return null;
    return sortDirection === 'asc' ? (
      <ArrowUp size={14} style={styles.sortIcon} />
    ) : (
      <ArrowDown size={14} style={styles.sortIcon} />
    );
  };

  return (
    <div style={styles.container}>
      <header className="page-header">
        <h1 className="page-title">لوحة التحكم</h1>
        <span style={styles.subtitle}>
          {searchQuery
            ? `النتائج: ${filteredPermits.length} من ${totalCount} تصريح`
            : `إجمالي التصاريح: ${totalCount} (جهاز: ${deviceCount}، حفر: ${excavationCount})`}
        </span>
      </header>

      {/* Progress Summary Cards */}
      <div style={styles.progressCardsContainer}>
        <div style={styles.progressCard}>
          <span style={styles.progressCardTitle}>التأمين</span>
          <span style={styles.progressCardValue}>{insuranceProgress.complete}/{insuranceProgress.total} مكتمل ({insuranceProgress.percent}%)</span>
          <Progress
            value={insuranceProgress.percent}
            color={insuranceProgress.percent === 100 ? 'success' : 'warning'}
            size="sm"
            className="w-full"
          />
        </div>
        <div style={styles.progressCard}>
          <span style={styles.progressCardTitle}>الحفر</span>
          <span style={styles.progressCardValue}>{excavationProgress.complete}/{excavationProgress.total} مكتمل ({excavationProgress.percent}%)</span>
          <Progress
            value={excavationProgress.percent}
            color={excavationProgress.percent === 100 ? 'success' : 'warning'}
            size="sm"
            className="w-full"
          />
        </div>
        <div style={styles.progressCard}>
          <span style={styles.progressCardTitle}>الإشراف</span>
          <span style={styles.progressCardValue}>{supervisionProgress.complete}/{supervisionProgress.total} مكتمل ({supervisionProgress.percent}%)</span>
          <Progress
            value={supervisionProgress.percent}
            color={supervisionProgress.percent === 100 ? 'success' : 'warning'}
            size="sm"
            className="w-full"
          />
        </div>
      </div>

      <main className="page-content">
        {isLoading ? (
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>العميل</th>
                  <th style={styles.th}>النوع</th>
                  <th style={styles.th}>المنطقة</th>
                  <th style={styles.th}>الحالة</th>
                  <th style={styles.th}>التاريخ</th>
                </tr>
              </thead>
              <tbody>
                {[...Array(6)].map((_, i) => (
                  <tr key={i} style={{ ...styles.tr, ...(i % 2 === 1 ? styles.trOdd : {}) }}>
                    <td style={styles.td}><div className="skeleton" style={{ height: '20px', width: '80%' }} /></td>
                    <td style={styles.td}><div className="skeleton" style={{ height: '20px', width: '50%' }} /></td>
                    <td style={styles.td}><div className="skeleton" style={{ height: '20px', width: '60%' }} /></td>
                    <td style={styles.td}><div className="skeleton" style={{ height: '20px', width: '40%' }} /></td>
                    <td style={styles.td}><div className="skeleton" style={{ height: '20px', width: '30%' }} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : filteredPermits.length === 0 ? (
          <div className="empty-state">
            <FileText size={48} className="empty-state-icon" />
            <h2 className="empty-state-title">لا توجد تصاريح</h2>
            <p className="empty-state-body">
              {searchQuery ? 'لا توجد نتائج مطابقة للبحث.' : 'لم يتم إضافة أي تصاريح بعد.'}
            </p>
          </div>
        ) : (
          <div style={styles.tableWrapper}>
            <div style={styles.searchContainer}>
              <Search size={18} style={styles.searchIcon} />
              <Input
                type="text"
                className="w-full"
                style={styles.searchInput}
                placeholder="بحث بالاسم أو رقم القطعة..."
                value={searchQuery}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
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
            <div style={styles.filterRow} className="filter-row">
              <div style={styles.filterGroup}>
                <Button
                  size="sm"
                  variant={(typeFilter === 'all' ? 'primary' : 'outline') as 'primary' | 'secondary' | 'tertiary' | 'outline' | 'ghost' | 'danger' | 'danger-soft'}
                  onPress={() => setTypeFilter('all')}
                >
                  الكل ({totalCount})
                </Button>
                <Button
                  size="sm"
                  variant={(typeFilter === 'device' ? 'primary' : 'outline') as 'primary' | 'secondary' | 'tertiary' | 'outline' | 'ghost' | 'danger' | 'danger-soft'}
                  onPress={() => setTypeFilter('device')}
                >
                  جهاز ({deviceFilteredCount})
                </Button>
                <Button
                  size="sm"
                  variant={(typeFilter === 'excavation' ? 'primary' : 'outline') as 'primary' | 'secondary' | 'tertiary' | 'outline' | 'ghost' | 'danger' | 'danger-soft'}
                  onPress={() => setTypeFilter('excavation')}
                >
                  حفر ({excavationFilteredCount})
                </Button>
              </div>
              <Select
                className="w-full"
                style={styles.areaSelect}
                value={areaFilter}
                onChange={(val) => setAreaFilter(String(val ?? 'all'))}
              >
                <Select.Trigger>
                  <Select.Value />
                </Select.Trigger>
                <Select.Popover>
                  <ListBox>
                    <ListBox.Item key="all">كل المناطق</ListBox.Item>
                    {distinctAreas.map((area) => (
                      <ListBox.Item key={area}>{area}</ListBox.Item>
                    ))}
                  </ListBox>
                </Select.Popover>
              </Select>
              <div style={styles.filterGroup}>
                <Button
                  size="sm"
                  variant={(statusFilter === 'all' ? 'primary' : 'outline') as 'primary' | 'secondary' | 'tertiary' | 'outline' | 'ghost' | 'danger' | 'danger-soft'}
                  onPress={() => setStatusFilter('all')}
                >
                  الكل ({totalCount})
                </Button>
                <Button
                  size="sm"
                  variant={(statusFilter === 'completed' ? 'primary' : 'outline') as 'primary' | 'secondary' | 'tertiary' | 'outline' | 'ghost' | 'danger' | 'danger-soft'}
                  onPress={() => setStatusFilter('completed')}
                >
                  مكتمل ({completedCount})
                </Button>
                <Button
                  size="sm"
                  variant={(statusFilter === 'in_progress' ? 'primary' : 'outline') as 'primary' | 'secondary' | 'tertiary' | 'outline' | 'ghost' | 'danger' | 'danger-soft'}
                  onPress={() => setStatusFilter('in_progress')}
                >
                  قيد العمل ({inProgressCount})
                </Button>
              </div>
            </div>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th} onClick={() => handleSort('clientName')}>
                    <span style={styles.thContent}>
                      العميل
                      <SortIcon column="clientName" />
                    </span>
                  </th>
                  <th style={styles.th} onClick={() => handleSort('type')}>
                    <span style={styles.thContent}>
                      النوع
                      <SortIcon column="type" />
                    </span>
                  </th>
                  <th style={styles.th} onClick={() => handleSort('area')}>
                    <span style={styles.thContent}>
                      المنطقة
                      <SortIcon column="area" />
                    </span>
                  </th>
                  <th style={styles.th} onClick={() => handleSort('status')}>
                    <span style={styles.thContent}>
                      الحالة
                      <SortIcon column="status" />
                    </span>
                  </th>
                  <th style={styles.th} onClick={() => handleSort('createdAt')} className="focus-ring hide-mobile">
                    <span style={styles.thContent}>
                      التاريخ
                      <SortIcon column="createdAt" />
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {paginatedPermits.map((permit, index) => (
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
                    </td>
                    <td style={styles.td}>
                      <span
                        className={
                          permit.type === 'device'
                            ? 'badge badge-success'
                            : 'badge badge-info'
                        }
                      >
                        {permit.type === 'device' ? 'جهاز' : 'حفر'}
                      </span>
                    </td>
                    <td style={styles.td}>{permit.area}</td>
                    <td style={styles.td}>
                      <span
                        className={`badge ${
                          permit.status === 'مكتمل'
                            ? 'badge-success'
                            : 'badge-warning'
                        }`}
                      >
                        {permit.status}
                      </span>
                    </td>
                    <td style={styles.td} className="hide-mobile">{permit.createdAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {totalPages > 1 && (
              <div style={styles.paginationContainer}>
                <Button
                  variant="outline"
                  size="sm"
                  onPress={() => setCurrentPage(p => Math.max(1, p - 1))}
                  isDisabled={currentPage === 1}
                >
                  السابق
                </Button>
                <span style={styles.paginationInfo}>
                  صفحة {currentPage} من {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onPress={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  isDisabled={currentPage === totalPages}
                >
                  التالي
                </Button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: '100vh',
    backgroundColor: 'var(--bg)',
  },
  subtitle: {
    fontSize: 'var(--text-sm)',
    color: 'var(--text)',
  },
  searchContainer: {
    position: 'relative',
    maxWidth: '400px',
    marginBottom: 'var(--space-4)',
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
  filterRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 'var(--space-3)',
    alignItems: 'center',
    marginBottom: 'var(--space-4)',
  },
  filterGroup: {
    display: 'flex',
    gap: 'var(--space-2)',
  },
  areaSelect: {
    maxWidth: '200px',
  },
  loadingContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 'var(--space-12)',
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
  },
  clientName: {
    fontWeight: 500,
    color: 'var(--text-h)',
  },
  paginationContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 'var(--space-4)',
    padding: 'var(--space-6)',
    borderTop: '1px solid var(--border)',
  },
  paginationInfo: {
    fontSize: 'var(--text-sm)',
    color: 'var(--text)',
    minWidth: '100px',
    textAlign: 'center',
  },
  progressCardsContainer: {
    display: 'flex',
    gap: 'var(--space-4)',
    padding: 'var(--space-4)',
    backgroundColor: 'var(--surface)',
    borderBottom: '1px solid var(--border)',
    flexWrap: 'wrap' as const,
  },
  progressCard: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: 'var(--space-2)',
    minWidth: '200px',
    flex: '1 1 200px',
    padding: 'var(--space-4)',
    backgroundColor: 'var(--stone-100)',
    borderRadius: 'var(--radius-md)',
  },
  progressCardTitle: {
    fontSize: 'var(--text-sm)',
    fontWeight: 600,
    color: 'var(--text-h)',
  },
  progressCardValue: {
    fontSize: 'var(--text-xs)',
    color: 'var(--text)',
  },
};

export default DashboardPage;
