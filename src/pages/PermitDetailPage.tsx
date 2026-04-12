// PermitDetailPage - unified permit view/edit page
// Replaces PermitViewPage + both form pages with inline editing via CheckpointEditor

import { useState, useEffect } from 'react';
import { clientDb, id } from '../lib/clientDb';
import { useAuth } from '../lib/useAuth';
import { CheckpointBadge } from '../components/permits/CheckpointBadge';
import { CheckpointEditor } from '../components/permits/CheckpointEditor';
import { PermitAttachments } from '../components/permits/PermitAttachments';
import { ActivityLog } from '../components/permits/ActivityLog';
import { FIELD_LABELS } from '../lib/fieldLabels';
import { Edit, X, Save } from 'lucide-react';

interface PermitDetailPageProps {
  id?: string;
  type?: 'device' | 'excavation';
  onNavigate?: (path: string) => void;
}

// Device permit editable fields
const DEVICE_FIELDS = [
  // Insurance
  'insuranceSubmit', 'insuranceReceive', 'insuranceDate', 'insurancePayment',
  // Water meter
  'waterMeterSubmit', 'waterMeterPayment',
  // Supervision
  'supervisionSubmit', 'supervisionReceive', 'supervisionExport',
  // Mining
  'miningSubmit', 'miningPayment',
  // Financials
  'totalExpense', 'paidToOffice', 'amountDue',
];

// Excavation permit editable fields
const EXCAVATION_FIELDS = [
  'submission', 'feePayment', 'supervisionSubmit',
];

// Device permit section structure
const DEVICE_SECTIONS = [
  { key: 'insurance', title: 'التأمينات', fields: ['insuranceSubmit', 'insuranceReceive', 'insuranceDate', 'insurancePayment'] },
  { key: 'waterMeter', title: 'عداد المياه', fields: ['waterMeterSubmit', 'waterMeterPayment'] },
  { key: 'supervision', title: 'شهادة الإشراف', fields: ['supervisionSubmit', 'supervisionReceive', 'supervisionExport'] },
  { key: 'mining', title: 'تصريح التعدين', fields: ['miningSubmit', 'miningPayment'] },
];

// Excavation permit section structure
const EXCAVATION_SECTIONS = [
  { key: 'excavation', title: 'بيانات تصريح الحفر', fields: ['submission', 'feePayment', 'supervisionSubmit'] },
];

export function PermitDetailPage({ id: permitId, type: permitType, onNavigate }: PermitDetailPageProps) {
  const { user } = useAuth();
  const [editMode, setEditMode] = useState(false);
  const [localValues, setLocalValues] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  // Query the specific permit
  const { data: permitData } = clientDb.useQuery(
    permitType === 'device' && permitId
      ? { devicePermits: { $: { where: { id: permitId } } } }
      : permitType === 'excavation' && permitId
      ? { excavationPermits: { $: { where: { id: permitId } } } }
      : { devicePermits: [], excavationPermits: [] },
    { allow: [] }
  );

  // Query clients for client info
  const { data: clientsData } = clientDb.useQuery({ clients: {} });

  // Get permit from data
  const permit = permitType === 'device'
    ? permitData?.devicePermits?.[0]
    : permitData?.excavationPermits?.[0];

  // Get client info
  const clients = clientsData?.clients || [];
  const client = clients.find((c: any) => c.id === permit?.clientId);

  // Initialize local values when entering edit mode
  useEffect(() => {
    if (editMode && permit) {
      setLocalValues({ ...permit });
    }
  }, [editMode, permit]);

  const navigateTo = (path: string) => {
    if (onNavigate) {
      onNavigate(path);
    } else {
      window.location.hash = path;
    }
  };

  const handleEdit = () => {
    setEditMode(true);
  };

  const handleCancel = () => {
    setEditMode(false);
    setLocalValues({});
  };

  const handleSave = async () => {
    if (!permit || !permitId) return;
    setIsSaving(true);

    try {
      // Compute diff and build log entries
      const logs: any[] = [];
      const editableFields = permitType === 'device' ? DEVICE_FIELDS : EXCAVATION_FIELDS;

      for (const field of editableFields) {
        const oldVal = permit[field] || '';
        const newVal = localValues[field] || '';
        if (oldVal !== newVal) {
          logs.push({
            permitId: permitId,
            permitType: permitType || 'device',
            userId: user?.id || 'unknown',
            userName: user?.email || 'مستخدم',
            fieldName: field,
            fieldLabel: FIELD_LABELS[field] || field,
            oldValue: oldVal,
            newValue: newVal,
            timestamp: Date.now(),
          });
        }
      }

      // Build transact chunks
      const docType = permitType === 'device' ? 'devicePermits' : 'excavationPermits';
      const chunks = [
        clientDb.tx[docType][permitId].merge(localValues),
        ...logs.map((log) => clientDb.tx.permitLogs[id()].create(log)),
      ];

      await clientDb.transact(chunks);
      setEditMode(false);
    } catch (error) {
      console.error('Failed to save permit:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCheckpointChange = (field: string, value: string) => {
    setLocalValues((prev) => ({ ...prev, [field]: value }));
  };

  const handleFieldChange = (field: string, value: string) => {
    setLocalValues((prev) => ({ ...prev, [field]: value }));
  };

  if (!permit || !permitId) {
    return (
      <div style={styles.container} dir="rtl">
        <header style={styles.header}>
          <button onClick={() => navigateTo('/permits')} style={styles.backButton}>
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
  const sections = isDevice ? DEVICE_SECTIONS : EXCAVATION_SECTIONS;

  const renderCheckpoint = (field: string, label: string) => {
    if (editMode) {
      return (
        <CheckpointEditor
          key={field}
          value={localValues[field] || ''}
          label={label}
          editMode={editMode}
          onChange={(val) => handleCheckpointChange(field, val)}
        />
      );
    }
    return <CheckpointBadge key={field} value={permit[field] || ''} label={label} />;
  };

  return (
    <div style={styles.container} dir="rtl">
      <header style={styles.header}>
        <button onClick={() => navigateTo('/permits')} style={styles.backButton}>
          العودة
        </button>
        <h1 style={styles.title}>{pageTitle}</h1>
        {!editMode ? (
          <button onClick={handleEdit} style={styles.editButton}>
            <Edit size={16} />
            تعديل
          </button>
        ) : (
          <div style={styles.editActions}>
            <button onClick={handleCancel} style={styles.cancelButton}>
              <X size={16} />
              إلغاء
            </button>
            <button onClick={handleSave} disabled={isSaving} style={styles.saveButton}>
              <Save size={16} />
              {isSaving ? 'جارٍ الحفظ...' : 'حفظ'}
            </button>
          </div>
        )}
      </header>

      <main style={styles.main}>
        {/* Client Info Section */}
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

        {/* Checkpoint Sections */}
        {sections.map((section) => (
          <div key={section.key} style={styles.section}>
            <h2 style={styles.sectionTitle}>{section.title}</h2>
            <div style={styles.checkpointGrid}>
              {section.fields.map((field) =>
                renderCheckpoint(field, FIELD_LABELS[field] || field)
              )}
            </div>
          </div>
        ))}

        {/* Financials Section (device permit only) */}
        {isDevice && (
          <div style={styles.section}>
            <h2 style={styles.sectionTitle}>المعلومات المالية</h2>
            <div style={styles.financialsGrid}>
              {['totalExpense', 'paidToOffice', 'amountDue'].map((field) => (
                <div key={field} style={styles.financialItem}>
                  <span style={styles.financialLabel}>{FIELD_LABELS[field]}</span>
                  {editMode ? (
                    <input
                      type="text"
                      value={localValues[field] || ''}
                      onChange={(e) => handleFieldChange(field, e.target.value)}
                      style={styles.financialInput}
                      placeholder="المبلغ"
                    />
                  ) : (
                    <span style={styles.financialValue}>
                      {permit[field] || '—'}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Files Section */}
        <div style={styles.section}>
          <PermitAttachments
            permitId={permitId}
            permitType={permitType || 'device'}
            editMode={editMode}
          />
        </div>

        {/* Activity Log Section */}
        <div style={styles.section}>
          <ActivityLog permitId={permitId} />
        </div>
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
  editActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  cancelButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '8px 14px',
    fontSize: '14px',
    fontWeight: 500,
    color: '#6B7280',
    backgroundColor: '#FFFFFF',
    border: '1px solid #E5E4E7',
    borderRadius: '8px',
    cursor: 'pointer',
  },
  saveButton: {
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
    opacity: 1,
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
    gap: '8px',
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
  financialInput: {
    padding: '10px 12px',
    fontSize: '16px',
    border: '1px solid #E5E4E7',
    borderRadius: '8px',
    backgroundColor: '#FFFFFF',
    color: '#08060d',
    outline: 'none',
    textAlign: 'right',
    fontFamily: 'inherit',
    fontVariantNumeric: 'tabular-nums',
  },
};

export default PermitDetailPage;