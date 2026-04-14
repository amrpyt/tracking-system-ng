import { useEffect, useState, useMemo } from 'react';
import { FileText, ArrowUp, ArrowDown, Search, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { DevicePermitRecord, ExcavationPermitRecord, ClientRecord } from '../lib/types';
// NOTE: HeroUI removed — using native HTML elements styled via index.css

interface DashboardPageProps {
  onNavigate?: (path: string) => void;
}

type SortColumn = 'clientName' | 'type' | 'area' | 'status' | 'createdAt';
type SortDirection = 'asc' | 'desc';

function SortIcon({ column, sortColumn, sortDirection }: { column: SortColumn; sortColumn: SortColumn; sortDirection: SortDirection }) {
  if (sortColumn !== column) return null;
  return sortDirection === 'asc' ? (
    <ArrowUp size={14} style={{ color: 'var(--amber)' }} />
  ) : (
    <ArrowDown size={14} style={{ color: 'var(--amber)' }} />
  );
}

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

  // Reset to page 1 when filters change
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

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg)' }}>
      <header className="page-header">
        <h1 className="page-title">لوحة التحكم</h1>
        <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text)' }}>
          {searchQuery
            ? `النتائج: ${filteredPermits.length} من ${totalCount} تصريح`
            : `إجمالي التصاريح: ${totalCount} (جهاز: ${deviceCount}، حفر: ${excavationCount})`}
        </span>
      </header>

      {/* Progress Summary Cards */}
      <div style={{ display: 'flex', gap: 'var(--space-4)', padding: 'var(--space-4)', backgroundColor: 'var(--surface)', borderBottom: '1px solid var(--border)', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', minWidth: '200px', flex: '1 1 200px', padding: 'var(--space-4)', backgroundColor: 'var(--stone-100)', borderRadius: 'var(--radius-md)' }}>
          <span style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--text-h)' }}>التأمين</span>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text)' }}>{insuranceProgress.complete}/{insuranceProgress.total} مكتمل ({insuranceProgress.percent}%)</span>
          <progress value={insuranceProgress.percent} max={100} style={{ width: '100%', height: '6px', accentColor: 'var(--amber)' }} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', minWidth: '200px', flex: '1 1 200px', padding: 'var(--space-4)', backgroundColor: 'var(--stone-100)', borderRadius: 'var(--radius-md)' }}>
          <span style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--text-h)' }}>الحفر</span>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text)' }}>{excavationProgress.complete}/{excavationProgress.total} مكتمل ({excavationProgress.percent}%)</span>
          <progress value={excavationProgress.percent} max={100} style={{ width: '100%', height: '6px', accentColor: 'var(--amber)' }} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', minWidth: '200px', flex: '1 1 200px', padding: 'var(--space-4)', backgroundColor: 'var(--stone-100)', borderRadius: 'var(--radius-md)' }}>
          <span style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--text-h)' }}>الإشراف</span>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text)' }}>{supervisionProgress.complete}/{supervisionProgress.total} مكتمل ({supervisionProgress.percent}%)</span>
          <progress value={supervisionProgress.percent} max={100} style={{ width: '100%', height: '6px', accentColor: 'var(--amber)' }} />
        </div>
      </div>

      <main className="page-content">
        {isLoading ? (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>العميل</th>
                  <th>النوع</th>
                  <th>المنطقة</th>
                  <th>الحالة</th>
                  <th>التاريخ</th>
                </tr>
              </thead>
              <tbody>
                {[...Array(6)].map((_, i) => (
                  <tr key={i} style={{ backgroundColor: i % 2 === 1 ? 'var(--stone-50)' : 'transparent' }}>
                    <td><div className="skeleton" style={{ height: '20px', width: '80%' }} /></td>
                    <td><div className="skeleton" style={{ height: '20px', width: '50%' }} /></td>
                    <td><div className="skeleton" style={{ height: '20px', width: '60%' }} /></td>
                    <td><div className="skeleton" style={{ height: '20px', width: '40%' }} /></td>
                    <td><div className="skeleton" style={{ height: '20px', width: '30%' }} /></td>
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
          <div>
            {/* Search */}
            <div style={{ position: 'relative', maxWidth: '400px', marginBottom: 'var(--space-4)' }}>
              <Search size={18} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
              <input
                type="text"
                className="input"
                style={{ paddingRight: '36px' }}
                placeholder="بحث بالاسم أو رقم القطعة..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  style={{ position: 'absolute', left: '8px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '4px' }}
                  onClick={() => setSearchQuery('')}
                  aria-label="مسح البحث"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {/* Filters */}
            <div className="filter-bar">
              <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                <button className={`filter-chip${typeFilter === 'all' ? ' filter-chip--active' : ''}`} onClick={() => setTypeFilter('all')}>
                  الكل ({totalCount})
                </button>
                <button className={`filter-chip${typeFilter === 'device' ? ' filter-chip--active' : ''}`} onClick={() => setTypeFilter('device')}>
                  جهاز ({deviceFilteredCount})
                </button>
                <button className={`filter-chip${typeFilter === 'excavation' ? ' filter-chip--active' : ''}`} onClick={() => setTypeFilter('excavation')}>
                  حفر ({excavationFilteredCount})
                </button>
              </div>
              <select
                className="input select"
                style={{ maxWidth: '200px', minHeight: '32px', padding: 'var(--space-2) var(--space-3)', fontSize: 'var(--text-xs)' }}
                value={areaFilter}
                onChange={(e) => setAreaFilter(e.target.value)}
              >
                <option value="all">كل المناطق</option>
                {distinctAreas.map((area) => (
                  <option key={area} value={area}>{area}</option>
                ))}
              </select>
              <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                <button className={`filter-chip${statusFilter === 'all' ? ' filter-chip--active' : ''}`} onClick={() => setStatusFilter('all')}>
                  الكل ({totalCount})
                </button>
                <button className={`filter-chip${statusFilter === 'completed' ? ' filter-chip--active' : ''}`} onClick={() => setStatusFilter('completed')}>
                  مكتمل ({completedCount})
                </button>
                <button className={`filter-chip${statusFilter === 'in_progress' ? ' filter-chip--active' : ''}`} onClick={() => setStatusFilter('in_progress')}>
                  قيد العمل ({inProgressCount})
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="table-wrapper" style={{ marginTop: 'var(--space-4)' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th style={{ cursor: 'pointer' }} onClick={() => handleSort('clientName')}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                        العميل <SortIcon column="clientName" sortColumn={sortColumn} sortDirection={sortDirection} />
                      </span>
                    </th>
                    <th style={{ cursor: 'pointer' }} onClick={() => handleSort('type')}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                        النوع <SortIcon column="type" sortColumn={sortColumn} sortDirection={sortDirection} />
                      </span>
                    </th>
                    <th style={{ cursor: 'pointer' }} onClick={() => handleSort('area')}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                        المنطقة <SortIcon column="area" sortColumn={sortColumn} sortDirection={sortDirection} />
                      </span>
                    </th>
                    <th style={{ cursor: 'pointer' }} onClick={() => handleSort('status')}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                        الحالة <SortIcon column="status" sortColumn={sortColumn} sortDirection={sortDirection} />
                      </span>
                    </th>
                    <th className="hide-mobile" style={{ cursor: 'pointer' }} onClick={() => handleSort('createdAt')}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                        التاريخ <SortIcon column="createdAt" sortColumn={sortColumn} sortDirection={sortDirection} />
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedPermits.map((permit, index) => (
                    <tr
                      key={`${permit.type}-${permit.id}`}
                      style={{
                        cursor: 'pointer',
                        transition: 'background-color var(--transition-fast)',
                        backgroundColor: index % 2 === 1 ? 'var(--stone-50)' : 'transparent',
                      }}
                      onClick={() => handleRowClick(permit)}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'var(--amber-bg)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = index % 2 === 1 ? 'var(--stone-50)' : 'transparent';
                      }}
                    >
                      <td style={{ fontWeight: 500, color: 'var(--text-h)' }}>{permit.clientName}</td>
                      <td>
                        <span className={permit.type === 'device' ? 'badge badge-success' : 'badge badge-info'}>
                          {permit.type === 'device' ? 'جهاز' : 'حفر'}
                        </span>
                      </td>
                      <td>{permit.area}</td>
                      <td>
                        <span className={`badge ${permit.status === 'مكتمل' ? 'badge badge-success' : 'badge badge-warning'}`}>
                          {permit.status}
                        </span>
                      </td>
                      <td className="hide-mobile">{permit.createdAt}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 'var(--space-4)', padding: 'var(--space-6)', borderTop: '1px solid var(--border)', marginTop: 'var(--space-2)' }}>
                <button className="btn btn-outline btn-sm" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>
                  السابق
                </button>
                <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text)', minWidth: '100px', textAlign: 'center' }}>
                  صفحة {currentPage} من {totalPages}
                </span>
                <button className="btn btn-outline btn-sm" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
                  التالي
                </button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default DashboardPage;
