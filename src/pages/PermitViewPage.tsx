import { useQuery } from '@instantdb/react';
import { Edit } from 'lucide-react';
import { CheckpointBadge } from '../components/permits/CheckpointBadge';

interface PermitViewPageProps {
  id?: string;
  type?: string;
  onNavigate?: (path: string) => void;
}

export function PermitViewPage({ id: permitId, type: permitType, onNavigate }: PermitViewPageProps) {
  // Query clients for client name lookup
  const { data } = useQuery({ clients: {} });

  // Query the specific permit
  const deviceQuery = useQuery(
    permitType === 'device' && permitId
      ? { devicePermits: { $: { where: { id: permitId } } } }
      : { devicePermits: [] },
    { allow: [] }
  );

  const excavationQuery = useQuery(
    permitType === 'excavation' && permitId
      ? { excavationPermits: { $: { where: { id: permitId } } } }
      : { excavationPermits: [] },
    { allow: [] }
  );

  const devicePermit = deviceQuery.data?.devicePermits?.[0];
  const excavationPermit = excavationQuery.data?.excavationPermits?.[0];
  const permit = devicePermit || excavationPermit;

  const navigateTo = (path: string) => {
    if (onNavigate) {
      onNavigate(path);
    } else {
      window.location.hash = path;
    }
  };

  // Build client lookup
  const clients = data?.clients || [];
  const clientMap = new Map<string, { name: string; plotNumber: string; area: string }>();
  clients.forEach((client: any) => {
    clientMap.set(client.id, {
      name: client.name,
      plotNumber: client.plotNumber,
      area: client.area,
    });
  });

  const client = clientMap.get(permit?.clientId);

  if (!permit) {
    return (
      <div style={styles.container} dir="rtl">
        <header style={styles.header}>
          <button onClick={() => navigateTo('#/permits')} style={styles.backButton}>
            العودة
          </button>
        </header>
        <main style={styles.main}>
          <p>التصريح غير موجود</p>
        </main>
      </div>
    );
  }

  const isDevice = permitType === 'device';
  const pageTitle = isDevice ? 'تفاصيل تصريح جهاز' : 'تفاصيل تصريح حفر';

  return (
    <div style={styles.container} dir="rtl">
      <header style={styles.header}>
        <button onClick={() => navigateTo('#/permits')} style={styles.backButton}>
          العودة
        </button>
        <h1 style={styles.title}>{pageTitle}</h1>
        <button
          onClick={() => navigateTo(`#/${isDevice ? 'permits/device' : 'permits/excavation'}/${permitId}/edit`)}
          style={styles.editButton}
        >
          <Edit size={16} />
          تعديل
        </button>
      </header>

      <main style={styles.main}>
        {/* Client Info */}
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>معلومات العميل</h2>
          <div style={styles.clientInfo}>
            <div style={styles.clientField}>
              <span style={styles.fieldLabel}>الاسم</span>
              <span style={styles.fieldValue}>{client?.name || '—'}</span>
            </div>
            <div style={styles.clientField}>
              <span style={styles.fieldLabel}>رقم القطعة</span>
              <span style={{ ...styles.fieldValue, fontVariantNumeric: 'tabular-nums' }}>
                {client?.plotNumber || '—'}
              </span>
            </div>
            <div style={styles.clientField}>
              <span style={styles.fieldLabel}>المنطقة</span>
              <span style={styles.fieldValue}>{client?.area || '—'}</span>
            </div>
          </div>
        </div>

        {isDevice ? (
          <>
            {/* Insurance Section */}
            <div style={styles.section}>
              <h2 style={styles.sectionTitle}>التأمينات</h2>
              <div style={styles.checkpointGrid}>
                <CheckpointBadge
                  value={devicePermit.insuranceSubmit}
                  label="تقديم التأمين"
                />
                <CheckpointBadge
                  value={devicePermit.insuranceReceive}
                  label="استلام التأمين"
                />
                <CheckpointBadge
                  value={devicePermit.insuranceDate}
                  label="تاريخ تقديم التأمين"
                />
                <CheckpointBadge
                  value={devicePermit.insurancePayment}
                  label="دفع رسوم التأمين"
                />
              </div>
            </div>

            {/* Water Meter Section */}
            <div style={styles.section}>
              <h2 style={styles.sectionTitle}>عداد المياه</h2>
              <div style={styles.checkpointGrid}>
                <CheckpointBadge
                  value={devicePermit.waterMeterSubmit}
                  label="تقديم عداد المياه"
                />
                <CheckpointBadge
                  value={devicePermit.waterMeterPayment}
                  label="دفع عداد المياه"
                />
              </div>
            </div>

            {/* Supervision Section */}
            <div style={styles.section}>
              <h2 style={styles.sectionTitle}>شهادة الإشراف</h2>
              <div style={styles.checkpointGrid}>
                <CheckpointBadge
                  value={devicePermit.supervisionSubmit}
                  label="تقديم الإشراف"
                />
                <CheckpointBadge
                  value={devicePermit.supervisionReceive}
                  label="استلام الإشراف"
                />
                <CheckpointBadge
                  value={devicePermit.supervisionExport}
                  label="تصدير الإشراف"
                />
              </div>
            </div>

            {/* Mining Section */}
            <div style={styles.section}>
              <h2 style={styles.sectionTitle}>تصريح التعدين</h2>
              <div style={styles.checkpointGrid}>
                <CheckpointBadge
                  value={devicePermit.miningSubmit}
                  label="تقديم التعدين"
                />
                <CheckpointBadge
                  value={devicePermit.miningPayment}
                  label="دفع رسوم التعدين"
                />
              </div>
            </div>

            {/* Financials Section */}
            <div style={styles.section}>
              <h2 style={styles.sectionTitle}>المعلومات المالية</h2>
              <div style={styles.financialsGrid}>
                <div style={styles.financialItem}>
                  <span style={styles.financialLabel}>إجمالي المصروفات</span>
                  <span style={styles.financialValue}>
                    {devicePermit.totalExpense || '—'}
                  </span>
                </div>
                <div style={styles.financialItem}>
                  <span style={styles.financialLabel}>المدفوع للمكتب</span>
                  <span style={styles.financialValue}>
                    {devicePermit.paidToOffice || '—'}
                  </span>
                </div>
                <div style={styles.financialItem}>
                  <span style={styles.financialLabel}>المبلغ المستحق</span>
                  <span style={styles.financialValue}>
                    {devicePermit.amountDue || '—'}
                  </span>
                </div>
              </div>
            </div>
          </>
        ) : (
          /* Excavation Permit */
          <div style={styles.section}>
            <h2 style={styles.sectionTitle}>بيانات تصريح الحفر</h2>
            <div style={styles.checkpointGrid}>
              <CheckpointBadge
                value={excavationPermit.submission}
                label="التقديم"
              />
              <CheckpointBadge
                value={excavationPermit.feePayment}
                label="دفع الرسوم"
              />
              <CheckpointBadge
                value={excavationPermit.supervisionSubmit}
                label="تقديم الإشراف"
              />
            </div>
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
    alignItems: 'center',
    gap: '16px',
    padding: '16px 24px',
    backgroundColor: '#FFFFFF',
    borderBottom: '1px solid #E5E4E7',
  },
  backButton: {
    padding: '8px 14px',
    fontSize: '14px',
    fontWeight: 500,
    color: '#2563EB',
    backgroundColor: '#FFFFFF',
    border: '1px solid #2563EB',
    borderRadius: '8px',
    cursor: 'pointer',
  },
  title: {
    flex: 1,
    fontSize: '20px',
    fontWeight: 600,
    color: '#08060d',
    margin: 0,
  },
  editButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '8px 14px',
    fontSize: '14px',
    fontWeight: 500,
    color: '#FFFFFF',
    backgroundColor: '#2563EB',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
  },
  main: {
    padding: '24px',
    maxWidth: '800px',
    margin: '0 auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: '12px',
    padding: '20px',
    border: '1px solid #E5E4E7',
  },
  sectionTitle: {
    fontSize: '16px',
    fontWeight: 600,
    color: '#08060d',
    margin: '0 0 16px 0',
    paddingBottom: '8px',
    borderBottom: '1px solid #E5E4E7',
  },
  clientInfo: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '16px',
  },
  clientField: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  fieldLabel: {
    fontSize: '12px',
    fontWeight: 400,
    color: '#6B7280',
  },
  fieldValue: {
    fontSize: '16px',
    fontWeight: 600,
    color: '#08060d',
  },
  checkpointGrid: {
    display: 'flex',
    gap: '12px',
    flexWrap: 'wrap',
  },
  financialsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '16px',
  },
  financialItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    padding: '12px',
    backgroundColor: '#F8FAFC',
    borderRadius: '8px',
  },
  financialLabel: {
    fontSize: '12px',
    fontWeight: 400,
    color: '#6B7280',
  },
  financialValue: {
    fontSize: '18px',
    fontWeight: 600,
    color: '#08060d',
    fontVariantNumeric: 'tabular-nums',
  },
};

export default PermitViewPage;
