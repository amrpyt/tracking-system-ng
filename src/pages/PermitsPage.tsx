import { useState } from 'react';
import { useQuery } from '@instantdb/react';
import { Plus, Search } from 'lucide-react';
import { CheckpointBadge } from '../components/permits/CheckpointBadge';

interface PermitsPageProps {
  onNavigate?: (path: string) => void;
}

type FilterTab = 'all' | 'device' | 'excavation';

export function PermitsPage({ onNavigate }: PermitsPageProps) {
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Query all permits and clients
  const { data } = useQuery({
    devicePermits: {},
    excavationPermits: {},
    clients: {},
  });

  const devicePermits = data?.devicePermits || [];
  const excavationPermits = data?.excavationPermits || [];
  const clients = data?.clients || [];

  const navigateTo = (path: string) => {
    if (onNavigate) {
      onNavigate(path);
    } else {
      window.location.hash = path;
    }
  };

  // Build client lookup map
  const clientMap = new Map<string, { name: string; plotNumber: string; area: string }>();
  clients.forEach((client: any) => {
    clientMap.set(client.id, {
      name: client.name,
      plotNumber: client.plotNumber,
      area: client.area,
    });
  });

  // Filter permits based on active tab and search term
  const filteredDevicePermits = devicePermits.filter((permit: any) => {
    if (activeTab !== 'all' && activeTab !== 'device') return false;
    const client = clientMap.get(permit.clientId);
    const matchesSearch =
      !searchTerm ||
      (client?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (client?.plotNumber || '').toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const filteredExcavationPermits = excavationPermits.filter((permit: any) => {
    if (activeTab !== 'all' && activeTab !== 'excavation') return false;
    const client = clientMap.get(permit.clientId);
    const matchesSearch =
      !searchTerm ||
      (client?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (client?.plotNumber || '').toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const totalPermits = filteredDevicePermits.length + filteredExcavationPermits.length;

  return (
    <div style={styles.container} dir="rtl">
      <header style={styles.header}>
        <h1 style={styles.title}>التصاريح</h1>
        <div style={styles.actions}>
          <button
            onClick={() => navigateTo('#/permits/device/new')}
            style={styles.addButton}
          >
            <Plus size={18} />
            إضافة تصريح جهاز
          </button>
          <button
            onClick={() => navigateTo('#/permits/excavation/new')}
            style={styles.addButtonSecondary}
          >
            <Plus size={18} />
            إضافة تصريح حفر
          </button>
        </div>
      </header>

      <div style={styles.controls}>
        {/* Search */}
        <div style={styles.searchWrapper}>
          <Search size={18} style={styles.searchIcon} />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="بحث بالاسم أو رقم القطعة..."
            style={styles.searchInput}
          />
        </div>

        {/* Filter Tabs */}
        <div style={styles.tabs}>
          <button
            onClick={() => setActiveTab('all')}
            style={{
              ...styles.tab,
              ...(activeTab === 'all' ? styles.tabActive : {}),
            }}
          >
            الكل ({devicePermits.length + excavationPermits.length})
          </button>
          <button
            onClick={() => setActiveTab('device')}
            style={{
              ...styles.tab,
              ...(activeTab === 'device' ? styles.tabActive : {}),
            }}
          >
            جهاز ({devicePermits.length})
          </button>
          <button
            onClick={() => setActiveTab('excavation')}
            style={{
              ...styles.tab,
              ...(activeTab === 'excavation' ? styles.tabActive : {}),
            }}
          >
            حفر ({excavationPermits.length})
          </button>
        </div>
      </div>

      <main style={styles.main}>
        {totalPermits === 0 ? (
          <div style={styles.emptyState}>
            <p style={styles.emptyHeading}>لا توجد بيانات</p>
            <p style={styles.emptyBody}>
              ابدأ بإضافة تصريح جديد أو استيراد بيانات من ملف CSV.
            </p>
          </div>
        ) : (
          <div style={styles.grid}>
            {/* Device Permits */}
            {filteredDevicePermits.map((permit: any) => {
              const client = clientMap.get(permit.clientId);
              return (
                <div
                  key={permit.id}
                  style={styles.card}
                  onClick={() => navigateTo(`#/permits/device/${permit.id}`)}
                >
                  <div style={styles.cardHeader}>
                    <span style={styles.permitTypeBadge}>جهاز</span>
                    <span style={styles.clientName}>{client?.name || '—'}</span>
                  </div>
                  <div style={styles.cardMeta}>
                    <span style={styles.metaText}>
                      {client?.plotNumber || '—'} | {client?.area || '—'}
                    </span>
                  </div>
                  <div style={styles.checkpointRow}>
                    <CheckpointBadge
                      value={permit.insuranceSubmit}
                      label="تقديم التأمين"
                    />
                    <CheckpointBadge
                      value={permit.supervisionSubmit}
                      label="تقديم الإشراف"
                    />
                    <CheckpointBadge
                      value={permit.miningSubmit}
                      label="تقديم التعدين"
                    />
                  </div>
                </div>
              );
            })}

            {/* Excavation Permits */}
            {filteredExcavationPermits.map((permit: any) => {
              const client = clientMap.get(permit.clientId);
              return (
                <div
                  key={permit.id}
                  style={styles.card}
                  onClick={() => navigateTo(`#/permits/excavation/${permit.id}`)}
                >
                  <div style={styles.cardHeader}>
                    <span style={{ ...styles.permitTypeBadge, backgroundColor: '#DBEAFE', color: '#2563EB' }}>
                      حفر
                    </span>
                    <span style={styles.clientName}>{client?.name || '—'}</span>
                  </div>
                  <div style={styles.cardMeta}>
                    <span style={styles.metaText}>
                      {client?.plotNumber || '—'} | {client?.area || '—'}
                    </span>
                  </div>
                  <div style={styles.checkpointRow}>
                    <CheckpointBadge
                      value={permit.submission}
                      label="التقديم"
                    />
                    <CheckpointBadge
                      value={permit.feePayment}
                      label="دفع الرسوم"
                    />
                    <CheckpointBadge
                      value={permit.supervisionSubmit}
                      label="تقديم الإشراف"
                    />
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
    backgroundColor: '#F8FAFC',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px 24px',
    backgroundColor: '#FFFFFF',
    borderBottom: '1px solid #E5E4E7',
  },
  title: {
    fontSize: '20px',
    fontWeight: 600,
    color: '#08060d',
    margin: 0,
  },
  actions: {
    display: 'flex',
    gap: '8px',
  },
  addButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '10px 16px',
    fontSize: '14px',
    fontWeight: 600,
    color: '#FFFFFF',
    backgroundColor: '#2563EB',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
  },
  addButtonSecondary: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '10px 16px',
    fontSize: '14px',
    fontWeight: 600,
    color: '#2563EB',
    backgroundColor: '#FFFFFF',
    border: '1px solid #2563EB',
    borderRadius: '8px',
    cursor: 'pointer',
  },
  controls: {
    padding: '16px 24px',
    backgroundColor: '#FFFFFF',
    borderBottom: '1px solid #E5E4E7',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  searchWrapper: {
    position: 'relative',
    width: '100%',
    maxWidth: '400px',
  },
  searchIcon: {
    position: 'absolute',
    right: '12px',
    top: '50%',
    transform: 'translateY(-50%)',
    color: '#94A3B8',
  },
  searchInput: {
    width: '100%',
    padding: '10px 12px 10px 40px',
    fontSize: '16px',
    border: '1px solid #E5E4E7',
    borderRadius: '8px',
    backgroundColor: '#F8FAFC',
    color: '#08060d',
    outline: 'none',
    textAlign: 'right',
    fontFamily: 'inherit',
  },
  tabs: {
    display: 'flex',
    gap: '8px',
  },
  tab: {
    padding: '8px 16px',
    fontSize: '14px',
    fontWeight: 500,
    color: '#6B7280',
    backgroundColor: '#FFFFFF',
    border: '1px solid #E5E4E7',
    borderRadius: '8px',
    cursor: 'pointer',
  },
  tabActive: {
    color: '#2563EB',
    backgroundColor: '#EFF6FF',
    border: '1px solid '#2563EB',
  },
  main: {
    padding: '24px',
  },
  emptyState: {
    textAlign: 'center',
    padding: '48px 24px',
  },
  emptyHeading: {
    fontSize: '18px',
    fontWeight: 600,
    color: '#08060d',
    margin: '0 0 8px 0',
  },
  emptyBody: {
    fontSize: '14px',
    color: '#6B7280',
    margin: 0,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: '16px',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: '12px',
    padding: '16px',
    border: '1px solid #E5E4E7',
    cursor: 'pointer',
    transition: 'box-shadow 0.15s',
  },
  cardHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '8px',
  },
  permitTypeBadge: {
    padding: '2px 8px',
    fontSize: '12px',
    fontWeight: 600,
    backgroundColor: '#DCFCE7',
    color: '#16A34A',
    borderRadius: '6px',
  },
  clientName: {
    fontSize: '16px',
    fontWeight: 600,
    color: '#08060d',
  },
  cardMeta: {
    marginBottom: '12px',
  },
  metaText: {
    fontSize: '13px',
    color: '#6B7280',
    fontVariantNumeric: 'tabular-nums',
  },
  checkpointRow: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap',
  },
};

export default PermitsPage;
