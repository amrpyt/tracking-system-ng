import { useAuth } from '../lib/useAuth';
import { Users, FileText, Upload, Building2, ArrowLeft } from 'lucide-react';

interface DashboardProps {
  onNavigate?: (path: string) => void;
}

export function Dashboard({ onNavigate }: DashboardProps) {
  const { user, role } = useAuth();

  return (
    <div style={styles.container}>
      {/* Header */}
      <header style={styles.header}>
        <div style={styles.greeting}>
          <h1 style={styles.title}>لوحة التحكم</h1>
          <p style={styles.subtitle}>مرحباً {user?.email}</p>
        </div>
      </header>

      {/* Main Content */}
      <main style={styles.main}>
        <p style={styles.sectionLabel}>الإجراءات السريعة</p>

        <div style={styles.cardGrid}>
          {/* Clients */}
          <button
            onClick={() => onNavigate?.('/clients')}
            className="card card-interactive dashboard-action-card"
          >
            <div style={styles.cardIcon} className="card-icon-info">
              <Building2 size={24} />
            </div>
            <div style={styles.cardContent}>
              <h3 style={styles.cardTitle}>العملاء</h3>
              <p style={styles.cardDesc}>عرض وإدارة بيانات العملاء</p>
            </div>
            <ArrowLeft size={18} style={styles.cardArrow} />
          </button>

          {/* Permits */}
          <button
            onClick={() => onNavigate?.('/permits')}
            className="card card-interactive dashboard-action-card"
          >
            <div style={styles.cardIcon} className="card-icon-accent">
              <FileText size={24} />
            </div>
            <div style={styles.cardContent}>
              <h3 style={styles.cardTitle}>الأذونات</h3>
              <p style={styles.cardDesc}>عرض وتصاريح الحفر والأجهزة</p>
            </div>
            <ArrowLeft size={18} style={styles.cardArrow} />
          </button>

          {/* Import */}
          <button
            onClick={() => onNavigate?.('/import')}
            className="card card-interactive dashboard-action-card"
          >
            <div style={styles.cardIcon} className="card-icon-success">
              <Upload size={24} />
            </div>
            <div style={styles.cardContent}>
              <h3 style={styles.cardTitle}>استيراد CSV</h3>
              <p style={styles.cardDesc}>استيراد بيانات من ملف Excel</p>
            </div>
            <ArrowLeft size={18} style={styles.cardArrow} />
          </button>

          {/* Users (admin only) */}
          {role === 'admin' && (
            <button
              onClick={() => onNavigate?.('/admin/users')}
              className="card card-interactive dashboard-action-card"
            >
              <div style={styles.cardIcon} className="card-icon-warning">
                <Users size={24} />
              </div>
              <div style={styles.cardContent}>
                <h3 style={styles.cardTitle}>إدارة المستخدمين</h3>
                <p style={styles.cardDesc}>عرض وتعديل صلاحيات الموظفين</p>
              </div>
              <ArrowLeft size={18} style={styles.cardArrow} />
            </button>
          )}
        </div>

        {/* Info message */}
        <div style={styles.infoBox}>
          <p style={styles.infoText}>
            استخدم القائمة الجانبية للتنقل بين الصفحات
          </p>
        </div>
      </main>

      <style>{`
        .card-icon-info { background-color: var(--info-bg); color: var(--info); }
        .card-icon-accent { background-color: var(--amber-bg); color: var(--amber); }
        .card-icon-success { background-color: var(--success-bg); color: var(--success); }
        .card-icon-warning { background-color: var(--warning-bg); color: var(--warning); }

        .dashboard-action-card {
          border-right: 3px solid transparent;
        }
        .dashboard-action-card:hover {
          border-right-color: var(--amber);
        }
      `}</style>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: '100vh',
    backgroundColor: 'var(--bg)',
  },
  header: {
    padding: 'var(--space-8) var(--space-6)',
    borderBottom: '1px solid var(--border)',
  },
  greeting: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-2)',
  },
  title: {
    fontSize: 'var(--text-3xl)',
    fontWeight: 700,
    color: 'var(--text-h)',
    margin: 0,
    lineHeight: 1.2,
  },
  subtitle: {
    fontSize: 'var(--text-base)',
    color: 'var(--text)',
    margin: 0,
  },
  main: {
    padding: 'var(--space-6)',
  },
  sectionLabel: {
    fontSize: 'var(--text-sm)',
    fontWeight: 600,
    color: 'var(--text)',
    margin: '0 0 var(--space-4) 0',
  },
  cardGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: 'var(--space-4)',
    marginBottom: 'var(--space-6)',
  },
  actionCard: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-4)',
    padding: 'var(--space-5)',
    textAlign: 'right',
    width: '100%',
    fontFamily: 'inherit',
  },
  cardIcon: {
    width: 48,
    height: 48,
    borderRadius: 'var(--radius-lg)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  cardContent: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-1)',
  },
  cardTitle: {
    fontSize: 'var(--text-base)',
    fontWeight: 600,
    color: 'var(--text-h)',
    margin: 0,
  },
  cardDesc: {
    fontSize: 'var(--text-sm)',
    color: 'var(--text)',
    margin: 0,
  },
  cardArrow: {
    color: 'var(--text)',
    flexShrink: 0,
  },
  infoBox: {
    padding: 'var(--space-4)',
    backgroundColor: 'var(--stone-100)',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--border)',
  },
  infoText: {
    fontSize: 'var(--text-sm)',
    color: 'var(--text)',
    margin: 0,
    textAlign: 'center',
  },
};

export default Dashboard;
