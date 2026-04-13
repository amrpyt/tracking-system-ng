import { useState, useEffect } from 'react';
import { Plus, Search, FileText } from 'lucide-react';
import { CheckpointBadge } from '../components/permits/CheckpointBadge';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/useAuth';
import type { DevicePermitRecord, ExcavationPermitRecord, ClientRecord } from '../lib/types';

interface PermitsPageProps {
  onNavigate?: (path: string) => void;
}

type FilterTab = 'all' | 'device' | 'excavation';

export function PermitsPage({ onNavigate }: PermitsPageProps) {
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [devicePermits, setDevicePermits] = useState<DevicePermitRecord[]>([]);
  const [excavationPermits, setExcavationPermits] = useState<ExcavationPermitRecord[]>([]);
  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const { role: userRole } = useAuth();
  const isManager = userRole === 'manager';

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

  const navigateTo = (path: string) => {
    onNavigate?.(path);
  };

  const clientMap = new Map<string, { name: string; plot_number: string; area: string }>();
  clients.forEach((client) => {
    clientMap.set(client.id, {
      name: client.name,
      plot_number: client.plot_number,
      area: client.area,
    });
  });

  const filteredDevicePermits = devicePermits.filter((permit) => {
    if (activeTab !== 'all' && activeTab !== 'device') return false;
    const client = clientMap.get(permit.client_id);
    const matchesSearch =
      !searchQuery ||
      (client?.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (client?.plot_number || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const filteredExcavationPermits = excavationPermits.filter((permit) => {
    if (activeTab !== 'all' && activeTab !== 'excavation') return false;
    const client = clientMap.get(permit.client_id);
    const matchesSearch =
      !searchQuery ||
      (client?.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (client?.plot_number || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const totalPermits = filteredDevicePermits.length + filteredExcavationPermits.length;

  return (
    <div style={styles.container}>
      <header className="page-header">
        <h1 className="page-title">التصاريح</h1>
        {!isManager && (
          <div style={styles.actions}>
            <button
              className="btn btn-secondary"
              onClick={() => navigateTo('/permits/device/new')}
            >
              <Plus size={18} />
              إضافة تصريح جهاز
            </button>
            <button
              className="btn btn-outline"
              onClick={() => navigateTo('/permits/excavation/new')}
            >
              <Plus size={18} />
              إضافة تصريح حفر
            </button>
          </div>
        )}
      </header>

      <div style={styles.controls}>
        <div style={styles.searchContainer}>
          <Search size={18} style={styles.searchIcon} />
          <input
            type="text"
            className="input"
            style={styles.searchInput}
            placeholder="بحث بالاسم أو رقم القطعة..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div style={styles.tabs}>
          <button
            className={`btn btn-sm ${activeTab === 'all' ? 'btn-secondary' : 'btn-outline'}`}
            onClick={() => setActiveTab('all')}
          >
            الكل ({devicePermits.length + excavationPermits.length})
          </button>
          <button
            className={`btn btn-sm ${activeTab === 'device' ? 'btn-secondary' : 'btn-outline'}`}
            onClick={() => setActiveTab('device')}
          >
            جهاز ({devicePermits.length})
          </button>
          <button
            className={`btn btn-sm ${activeTab === 'excavation' ? 'btn-secondary' : 'btn-outline'}`}
            onClick={() => setActiveTab('excavation')}
          >
            حفر ({excavationPermits.length})
          </button>
        </div>
      </div>

      <main className="page-content">
        {isLoading ? (
          <div style={styles.loadingContainer}>
            <div className="spinner" />
          </div>
        ) : totalPermits === 0 ? (
          <div className="empty-state">
            <FileText size={48} className="empty-state-icon" />
            <h2 className="empty-state-title">لا توجد بيانات</h2>
            <p className="empty-state-body">
              ابدأ بإضافة تصريح جديد أو استيراد بيانات من ملف CSV.
            </p>
          </div>
        ) : (
          <div style={styles.grid}>
            {filteredDevicePermits.map((permit) => {
              const client = clientMap.get(permit.client_id);
              return (
                <div
                  key={permit.id}
                  className="card card-interactive"
                  onClick={() => navigateTo(`/permits/device/${permit.id}`)}
                >
                  <div style={styles.cardHeader}>
                    <span className="badge badge-success">جهاز</span>
                    <span style={styles.clientName}>{client?.name || '—'}</span>
                  </div>
                  <div style={styles.cardMeta}>
                    <span style={styles.metaText}>
                      {client?.plot_number || '—'} | {client?.area || '—'}
                    </span>
                  </div>
                  <div style={styles.checkpointRow}>
                    <CheckpointBadge value={permit.insurance_submit} label="تقديم التأمين" />
                    <CheckpointBadge value={permit.supervision_submit} label="تقديم الإشراف" />
                    <CheckpointBadge value={permit.mining_submit} label="تقديم التعدين" />
                  </div>
                </div>
              );
            })}

            {filteredExcavationPermits.map((permit) => {
              const client = clientMap.get(permit.client_id);
              return (
                <div
                  key={permit.id}
                  className="card card-interactive"
                  onClick={() => navigateTo(`/permits/excavation/${permit.id}`)}
                >
                  <div style={styles.cardHeader}>
                    <span className="badge badge-info">حفر</span>
                    <span style={styles.clientName}>{client?.name || '—'}</span>
                  </div>
                  <div style={styles.cardMeta}>
                    <span style={styles.metaText}>
                      {client?.plot_number || '—'} | {client?.area || '—'}
                    </span>
                  </div>
                  <div style={styles.checkpointRow}>
                    <CheckpointBadge value={permit.submission} label="التقديم" />
                    <CheckpointBadge value={permit.fee_payment} label="دفع الرسوم" />
                    <CheckpointBadge value={permit.supervision_submit} label="تقديم الإشراف" />
                  </div>
                </div>
              );
            })}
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
  actions: {
    display: 'flex',
    gap: 'var(--space-3)',
  },
  controls: {
    padding: 'var(--space-4) var(--space-6)',
    backgroundColor: 'var(--bg)',
    borderBottom: '1px solid var(--border)',
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-3)',
  },
  searchContainer: {
    position: 'relative' as const,
    maxWidth: '400px',
  },
  searchIcon: {
    position: 'absolute' as const,
    right: 'var(--space-4)',
    top: '50%',
    transform: 'translateY(-50%)',
    color: 'var(--text)',
    pointerEvents: 'none' as const,
  },
  searchInput: {
    paddingRight: 'var(--space-10)',
  },
  tabs: {
    display: 'flex',
    gap: 'var(--space-2)',
  },
  cardHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-3)',
    marginBottom: 'var(--space-3)',
  },
  clientName: {
    fontSize: 'var(--text-base)',
    fontWeight: 600,
    color: 'var(--text-h)',
  },
  cardMeta: {
    marginBottom: 'var(--space-3)',
  },
  metaText: {
    fontSize: 'var(--text-sm)',
    color: 'var(--text)',
    fontVariantNumeric: 'tabular-nums',
  },
  checkpointRow: {
    display: 'flex',
    gap: 'var(--space-2)',
    flexWrap: 'wrap' as const,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: 'var(--space-4)',
  },
  loadingContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 'var(--space-12)',
  },
};

export default PermitsPage;
