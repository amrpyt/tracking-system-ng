import { clientDb } from '../lib/clientDb';
import { useQuery } from '@instantdb/react';
import { ChevronRight, Plus } from 'lucide-react';

interface ClientProfilePageProps {
  clientId: string;
  onNavigate?: (path: string) => void;
}

export function ClientProfilePage({ clientId, onNavigate }: ClientProfilePageProps) {
  // Query the specific client
  const { data: clientData, isLoading: clientLoading } = useQuery({
    clients: { where: { id: clientId } },
  });

  const client = clientData?.clients?.[0];

  // Query device permits linked to this client
  const { data: devicePermitsData } = useQuery({
    devicePermits: { where: { clientId } },
  });

  // Query excavation permits linked to this client
  const { data: excavationPermitsData } = useQuery({
    excavationPermits: { where: { clientId } },
  });

  const devicePermits = devicePermitsData?.devicePermits || [];
  const excavationPermits = excavationPermitsData?.excavationPermits || [];

  const handleBack = () => {
    onNavigate?.('#clients');
  };

  const getStatusColor = (status: string): string => {
    if (status === 'تم') return '#16A34A';
    if (status === 'ت') return '#D97706';
    if (status && status.trim()) return '#2563EB';
    return '#94A3B8';
  };

  const getStatusStyle = (status: string): React.CSSProperties => ({
    padding: '4px 8px',
    borderRadius: '6px',
    fontSize: '12px',
    fontWeight: 500,
    backgroundColor: `${getStatusColor(status)}20`,
    color: getStatusColor(status),
    display: 'inline-block',
  });

  if (clientLoading) {
    return (
      <div style={styles.container} dir="rtl">
        <div style={styles.loadingContainer}>
          <p style={styles.loadingText}>جارٍ التحميل...</p>
        </div>
      </div>
    );
  }

  if (!client) {
    return (
      <div style={styles.container} dir="rtl">
        <header style={styles.header}>
          <button onClick={handleBack} style={styles.backButton}>
            <ChevronRight size={20} />
          </button>
          <h1 style={styles.title}>العميل غير موجود</h1>
        </header>
      </div>
    );
  }

  return (
    <div style={styles.container} dir="rtl">
      <header style={styles.header}>
        <button onClick={handleBack} style={styles.backButton}>
          <ChevronRight size={20} />
        </button>
        <h1 style={styles.title}>ملف العميل</h1>
      </header>

      <main style={styles.main}>
        {/* Client Info Section */}
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>معلومات العميل</h2>
          <div style={styles.infoCard}>
            <div style={styles.infoGrid}>
              <div style={styles.infoItem}>
                <span style={styles.infoLabel}>الاسم</span>
                <span style={styles.infoValue}>{client.name}</span>
              </div>
              <div style={styles.infoItem}>
                <span style={styles.infoLabel}>رقم القطعة</span>
                <span style={styles.infoValue} dir="ltr">{client.plotNumber}</span>
              </div>
              <div style={styles.infoItem}>
                <span style={styles.infoLabel}>المنطقة</span>
                <span style={styles.infoValue}>{client.area}</span>
              </div>
            </div>
            {client.notes && (
              <div style={styles.notesSection}>
                <span style={styles.infoLabel}>ملاحظات</span>
                <p style={styles.notesText}>{client.notes}</p>
              </div>
            )}
          </div>
        </section>

        {/* Device Permits Section */}
        <section style={styles.section}>
          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>رخص الجهاز</h2>
            <button
              style={styles.addPermitButton}
              onClick={() => onNavigate?.('#permits/new')}
            >
              <Plus size={16} />
              إضافة تصريح جهاز
            </button>
          </div>

          {devicePermits.length === 0 ? (
            <div style={styles.emptyPermits}>
              <p style={styles.emptyPermitsText}>لا توجد تصاريح جهاز لهذا العميل</p>
            </div>
          ) : (
            <div style={styles.permitsList}>
              {devicePermits.map((permit) => (
                <div key={permit.id} style={styles.permitCard}>
                  <h3 style={styles.permitTitle}>رخصة جهاز</h3>
                  <div style={styles.checkpointsGrid}>
                    <div style={styles.checkpoint}>
                      <span style={styles.checkpointLabel}>تقديم التأمين</span>
                      <span style={getStatusStyle(permit.insuranceSubmit)}>
                        {permit.insuranceSubmit || '—'}
                      </span>
                    </div>
                    <div style={styles.checkpoint}>
                      <span style={styles.checkpointLabel}>استلام التأمين</span>
                      <span style={getStatusStyle(permit.insuranceReceive)}>
                        {permit.insuranceReceive || '—'}
                      </span>
                    </div>
                    <div style={styles.checkpoint}>
                      <span style={styles.checkpointLabel}>تاريخ التأمين</span>
                      <span style={getStatusStyle(permit.insuranceDate)}>
                        {permit.insuranceDate || '—'}
                      </span>
                    </div>
                    <div style={styles.checkpoint}>
                      <span style={styles.checkpointLabel}>دفع التأمين</span>
                      <span style={getStatusStyle(permit.insurancePayment)}>
                        {permit.insurancePayment || '—'}
                      </span>
                    </div>
                    <div style={styles.checkpoint}>
                      <span style={styles.checkpointLabel}>تقديم عداد المياه</span>
                      <span style={getStatusStyle(permit.waterMeterSubmit)}>
                        {permit.waterMeterSubmit || '—'}
                      </span>
                    </div>
                    <div style={styles.checkpoint}>
                      <span style={styles.checkpointLabel}>دفع عداد المياه</span>
                      <span style={getStatusStyle(permit.waterMeterPayment)}>
                        {permit.waterMeterPayment || '—'}
                      </span>
                    </div>
                    <div style={styles.checkpoint}>
                      <span style={styles.checkpointLabel}>تقديم الإشراف</span>
                      <span style={getStatusStyle(permit.supervisionSubmit)}>
                        {permit.supervisionSubmit || '—'}
                      </span>
                    </div>
                    <div style={styles.checkpoint}>
                      <span style={styles.checkpointLabel}>استلام الإشراف</span>
                      <span style={getStatusStyle(permit.supervisionReceive)}>
                        {permit.supervisionReceive || '—'}
                      </span>
                    </div>
                    <div style={styles.checkpoint}>
                      <span style={styles.checkpointLabel}>تصدير الإشراف</span>
                      <span style={getStatusStyle(permit.supervisionExport)}>
                        {permit.supervisionExport || '—'}
                      </span>
                    </div>
                    <div style={styles.checkpoint}>
                      <span style={styles.checkpointLabel}>تقديم التعدين</span>
                      <span style={getStatusStyle(permit.miningSubmit)}>
                        {permit.miningSubmit || '—'}
                      </span>
                    </div>
                    <div style={styles.checkpoint}>
                      <span style={styles.checkpointLabel}>دفع التعدين</span>
                      <span style={getStatusStyle(permit.miningPayment)}>
                        {permit.miningPayment || '—'}
                      </span>
                    </div>
                    <div style={styles.checkpoint}>
                      <span style={styles.checkpointLabel}>المصروفات الكلية</span>
                      <span style={getStatusStyle(permit.totalExpense)}>
                        {permit.totalExpense || '—'}
                      </span>
                    </div>
                    <div style={styles.checkpoint}>
                      <span style={styles.checkpointLabel}>المدفوع للمكتب</span>
                      <span style={getStatusStyle(permit.paidToOffice)}>
                        {permit.paidToOffice || '—'}
                      </span>
                    </div>
                    <div style={styles.checkpoint}>
                      <span style={styles.checkpointLabel}>المبلغ المستحق</span>
                      <span style={getStatusStyle(permit.amountDue)}>
                        {permit.amountDue || '—'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Excavation Permits Section */}
        <section style={styles.section}>
          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>تصاريح الحفر</h2>
            <button
              style={styles.addPermitButton}
              onClick={() => onNavigate?.('#permits/excavation/new')}
            >
              <Plus size={16} />
              إضافة تصريح حفر
            </button>
          </div>

          {excavationPermits.length === 0 ? (
            <div style={styles.emptyPermits}>
              <p style={styles.emptyPermitsText}>لا توجد تصاريح حفر لهذا العميل</p>
            </div>
          ) : (
            <div style={styles.permitsList}>
              {excavationPermits.map((permit) => (
                <div key={permit.id} style={styles.permitCard}>
                  <h3 style={styles.permitTitle}>رخصة حفر</h3>
                  <div style={styles.checkpointsGrid}>
                    <div style={styles.checkpoint}>
                      <span style={styles.checkpointLabel}>التقديم</span>
                      <span style={getStatusStyle(permit.submission)}>
                        {permit.submission || '—'}
                      </span>
                    </div>
                    <div style={styles.checkpoint}>
                      <span style={styles.checkpointLabel}>دفع الرسوم</span>
                      <span style={getStatusStyle(permit.feePayment)}>
                        {permit.feePayment || '—'}
                      </span>
                    </div>
                    <div style={styles.checkpoint}>
                      <span style={styles.checkpointLabel}>تقديم الإشراف</span>
                      <span style={getStatusStyle(permit.supervisionSubmit)}>
                        {permit.supervisionSubmit || '—'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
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
    alignItems: 'center',
    gap: '12px',
    padding: '16px 24px',
    backgroundColor: '#FFFFFF',
    borderBottom: '1px solid #E5E4E7',
  },
  backButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '36px',
    height: '36px',
    backgroundColor: '#F8FAFC',
    border: '1px solid #E5E4E7',
    borderRadius: '8px',
    cursor: 'pointer',
    color: '#08060d',
  },
  title: {
    fontSize: '20px',
    fontWeight: 600,
    color: '#08060d',
    margin: 0,
  },
  main: {
    padding: '24px',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '24px',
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
  section: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '12px',
  },
  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: '16px',
    fontWeight: 600,
    color: '#08060d',
    margin: 0,
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '12px',
    padding: '16px',
    border: '1px solid #E5E4E7',
  },
  infoGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
    gap: '16px',
  },
  infoItem: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '4px',
  },
  infoLabel: {
    fontSize: '12px',
    color: '#6b6375',
    textAlign: 'right' as const,
  },
  infoValue: {
    fontSize: '14px',
    fontWeight: 500,
    color: '#08060d',
    textAlign: 'right' as const,
  },
  notesSection: {
    marginTop: '12px',
    paddingTop: '12px',
    borderTop: '1px solid #E5E4E7',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '4px',
  },
  notesText: {
    fontSize: '14px',
    color: '#08060d',
    margin: 0,
    textAlign: 'right' as const,
  },
  addPermitButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    padding: '8px 12px',
    fontSize: '12px',
    fontWeight: 600,
    color: '#2563EB',
    backgroundColor: '#FFFFFF',
    border: '1px solid #2563EB',
    borderRadius: '6px',
    cursor: 'pointer',
  },
  emptyPermits: {
    backgroundColor: '#FFFFFF',
    borderRadius: '12px',
    padding: '24px',
    border: '1px solid #E5E4E7',
    textAlign: 'center' as const,
  },
  emptyPermitsText: {
    fontSize: '14px',
    color: '#6b6375',
    margin: 0,
  },
  permitsList: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '12px',
  },
  permitCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '12px',
    padding: '16px',
    border: '1px solid #E5E4E7',
  },
  permitTitle: {
    fontSize: '14px',
    fontWeight: 600,
    color: '#08060d',
    margin: '0 0 12px 0',
  },
  checkpointsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
    gap: '8px',
  },
  checkpoint: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '4px',
  },
  checkpointLabel: {
    fontSize: '11px',
    color: '#6b6375',
    textAlign: 'right' as const,
  },
};

export default ClientProfilePage;
