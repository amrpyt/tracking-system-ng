import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Plus, Search, Users } from 'lucide-react';
import { ClientForm } from '../components/clients/ClientForm';
import { ClientCard } from '../components/clients/ClientCard';
import type { ClientRecord } from '../lib/types';

interface ClientsPageProps {
  onNavigate?: (path: string) => void;
}

export function ClientsPage({ onNavigate }: ClientsPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchClients = async () => {
      const { data, error } = await supabase
        .from('clients')
        .select('*')
        .order('name', { ascending: true });

      if (!error && data) {
        setClients(data as ClientRecord[]);
      }
      setIsLoading(false);
    };

    fetchClients();
  }, []);

  const filteredClients = clients.filter((client) => {
    const query = searchQuery.toLowerCase();
    return (
      client.name.toLowerCase().includes(query) ||
      client.plot_number.toLowerCase().includes(query)
    );
  });

  const handleClientClick = (clientId: string) => {
    onNavigate?.(`/clients/${clientId}`);
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <header className="page-header">
        <h1 className="page-title">العملاء</h1>
        <button
          className="btn btn-secondary"
          onClick={() => setShowAddForm(true)}
        >
          <Plus size={18} />
          إضافة عميل
        </button>
      </header>

      {/* Search */}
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

      {/* Modal */}
      {showAddForm && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent} className="card">
            <ClientForm
              onSuccess={() => setShowAddForm(false)}
              onCancel={() => setShowAddForm(false)}
            />
          </div>
        </div>
      )}

      {/* Content */}
      <main className="page-content">
        {isLoading ? (
          <div style={styles.loadingContainer}>
            <div className="spinner" />
          </div>
        ) : filteredClients.length === 0 ? (
          <div className="empty-state">
            <Users size={48} className="empty-state-icon" />
            <h2 className="empty-state-title">لا توجد بيانات</h2>
            <p className="empty-state-body">
              ابدأ بإضافة عميل جديد أو استيراد بيانات من ملف CSV.
            </p>
            <button
              className="btn btn-primary"
              onClick={() => setShowAddForm(true)}
              style={{ marginTop: 'var(--space-4)' }}
            >
              <Plus size={18} />
              إضافة عميل
            </button>
          </div>
        ) : (
          <div style={styles.clientGrid}>
            {filteredClients.map((client) => (
              <ClientCard
                key={client.id}
                client={client}
                onClick={() => handleClientClick(client.id)}
              />
            ))}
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
  searchContainer: {
    position: 'relative' as const,
    padding: 'var(--space-4) var(--space-6)',
    backgroundColor: 'var(--bg)',
    borderBottom: '1px solid var(--border)',
  },
  searchIcon: {
    position: 'absolute' as const,
    right: 'var(--space-10)',
    top: '50%',
    transform: 'translateY(-50%)',
    color: 'var(--text)',
    pointerEvents: 'none' as const,
  },
  searchInput: {
    paddingRight: 'var(--space-10)',
  },
  modalOverlay: {
    position: 'fixed' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    backdropFilter: 'blur(4px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    padding: 'var(--space-4)',
  },
  modalContent: {
    maxWidth: '480px',
    width: '100%',
    maxHeight: '90vh',
    overflowY: 'auto' as const,
  },
  loadingContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 'var(--space-12)',
  },
  clientGrid: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: 'var(--space-3)',
  },
};

export default ClientsPage;
