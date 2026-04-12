import { useState } from 'react';
import { clientDb } from '../lib/clientDb';
import { useQuery } from '@instantdb/react';
import { Plus, Search } from 'lucide-react';
import { ClientForm } from '../components/clients/ClientForm';
import { ClientCard } from '../components/clients/ClientCard';

interface ClientsPageProps {
  onNavigate?: (path: string) => void;
}

export function ClientsPage({ onNavigate }: ClientsPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  const { data, isLoading } = useQuery({
    clients: { order: { name: 'asc' } },
  });

  const clients = data?.clients || [];

  // Filter clients based on search query
  const filteredClients = clients.filter((client) => {
    const query = searchQuery.toLowerCase();
    return (
      client.name.toLowerCase().includes(query) ||
      client.plotNumber.toLowerCase().includes(query)
    );
  });

  const handleClientClick = (clientId: string) => {
    onNavigate?.(`#clients/${clientId}`);
  };

  return (
    <div style={styles.container} dir="rtl">
      <header style={styles.header}>
        <h1 style={styles.title}>العملاء</h1>
        <button
          style={styles.addButton}
          onClick={() => setShowAddForm(true)}
        >
          <Plus size={18} />
          إضافة عميل
        </button>
      </header>

      <div style={styles.searchContainer}>
        <Search size={18} color="#6b6375" style={styles.searchIcon} />
        <input
          type="text"
          style={styles.searchInput}
          placeholder="بحث بالاسم أو رقم القطعة..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {showAddForm && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <ClientForm
              onSuccess={() => setShowAddForm(false)}
              onCancel={() => setShowAddForm(false)}
            />
          </div>
        </div>
      )}

      <main style={styles.main}>
        {isLoading ? (
          <div style={styles.loadingContainer}>
            <p style={styles.loadingText}>جارٍ التحميل...</p>
          </div>
        ) : filteredClients.length === 0 ? (
          <div style={styles.emptyState}>
            <h2 style={styles.emptyHeading}>لا توجد بيانات</h2>
            <p style={styles.emptyBody}>
              ابدأ بإضافة عميل جديد أو استيراد بيانات من ملف CSV.
            </p>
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
  searchContainer: {
    position: 'relative' as const,
    padding: '16px 24px',
    backgroundColor: '#FFFFFF',
    borderBottom: '1px solid #E5E4E7',
  },
  searchIcon: {
    position: 'absolute' as const,
    right: '40px',
    top: '50%',
    transform: 'translateY(-50%)',
    pointerEvents: 'none' as const,
  },
  searchInput: {
    width: '100%',
    padding: '10px 12px 10px 40px',
    fontSize: '14px',
    border: '1px solid #E5E4E7',
    borderRadius: '8px',
    backgroundColor: '#F8FAFC',
    color: '#08060d',
    outline: 'none',
    textAlign: 'right' as const,
    fontFamily: 'inherit',
  },
  modalOverlay: {
    position: 'fixed' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: '12px',
    padding: '24px',
    maxWidth: '500px',
    width: '90%',
    maxHeight: '90vh',
    overflowY: 'auto' as const,
  },
  main: {
    padding: '24px',
  },
  loadingContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '48px',
  },
  loadingText: {
    fontSize: '14px',
    color: '#6b6375',
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '64px 24px',
    textAlign: 'center' as const,
  },
  emptyHeading: {
    fontSize: '20px',
    fontWeight: 600,
    color: '#08060d',
    margin: '0 0 8px 0',
  },
  emptyBody: {
    fontSize: '14px',
    color: '#6b6375',
    margin: 0,
    maxWidth: '300px',
  },
  clientGrid: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '12px',
  },
};

export default ClientsPage;
