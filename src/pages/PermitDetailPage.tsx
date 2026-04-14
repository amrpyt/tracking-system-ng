// PermitDetailPage - unified permit view/edit page
// Inline editing via CheckpointEditor

import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/useAuth';
import { CheckpointBadge } from '../components/permits/CheckpointBadge';
import { CheckpointEditor } from '../components/permits/CheckpointEditor';
import { PermitAttachments } from '../components/permits/PermitAttachments';
import { ActivityLog } from '../components/permits/ActivityLog';
import { FIELD_LABELS } from '../lib/fieldLabels';
import { Edit, X, Save, ChevronRight } from 'lucide-react';
import { Button } from '@heroui/react';

interface PermitDetailPageProps {
  id?: string;
  type?: 'device' | 'excavation';
  onNavigate?: (path: string) => void;
}

// snake_case field names to match DB schema
const DEVICE_FIELDS = [
  'insurance_submit', 'insurance_receive', 'insurance_date', 'insurance_payment',
  'water_meter_submit', 'water_meter_payment',
  'supervision_submit', 'supervision_receive', 'supervision_export',
  'mining_submit', 'mining_payment',
  'total_expense', 'paid_to_office', 'amount_due',
];

const EXCAVATION_FIELDS = [
  'submission', 'fee_payment', 'supervision_submit',
];

const DEVICE_SECTIONS = [
  { key: 'insurance', title: 'التأمينات', fields: ['insurance_submit', 'insurance_receive', 'insurance_date', 'insurance_payment'] },
  { key: 'waterMeter', title: 'عداد المياه', fields: ['water_meter_submit', 'water_meter_payment'] },
  { key: 'supervision', title: 'شهادة الإشراف', fields: ['supervision_submit', 'supervision_receive', 'supervision_export'] },
  { key: 'mining', title: 'تصريح التعدين', fields: ['mining_submit', 'mining_payment'] },
];

const EXCAVATION_SECTIONS = [
  { key: 'excavation', title: 'بيانات تصريح الحفر', fields: ['submission', 'fee_payment', 'supervision_submit'] },
];

export function PermitDetailPage({ id: permitId, type: permitType, onNavigate }: PermitDetailPageProps) {
  const { user } = useAuth();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [permit, setPermit] = useState<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [clients, setClients] = useState<any[]>([]);
  const [editMode, setEditMode] = useState(false);
  const [localValues, setLocalValues] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!permitId || !permitType) return;

      const table = permitType === 'device' ? 'device_permits' : 'excavation_permits';
      const [permitRes, clientsRes] = await Promise.all([
        supabase.from(table).select('*').eq('id', permitId).single(),
        supabase.from('clients').select('*'),
      ]);

      if (!permitRes.error && permitRes.data) setPermit(permitRes.data);
      if (!clientsRes.error && clientsRes.data) setClients(clientsRes.data);
      setIsLoading(false);
    };

    fetchData();
  }, [permitId, permitType]);

  useEffect(() => {
    if (editMode && permit) {
      setLocalValues({ ...permit });
    }
  }, [editMode, permit]);

  const client = clients.find((c) => c.id === permit?.client_id);

  const navigateTo = (path: string) => onNavigate?.(path);
  const handleEdit = () => setEditMode(true);
  const handleCancel = () => {
    setEditMode(false);
    setLocalValues({});
  };

  const handleSave = async () => {
    if (!permit || !permitId || !permitType) return;
    setIsSaving(true);

    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const logInserts: any[] = [];
      const editableFields = permitType === 'device' ? DEVICE_FIELDS : EXCAVATION_FIELDS;

      for (const field of editableFields) {
        const oldVal = permit[field] || '';
        const newVal = localValues[field] || '';
        if (oldVal !== newVal) {
          logInserts.push({
            permit_id: permitId,
            permit_type: permitType,
            user_id: user?.id || 'unknown',
            user_name: user?.email || 'مستخدم',
            field_name: field,
            field_label: FIELD_LABELS[field] || field,
            old_value: oldVal,
            new_value: newVal,
          });
        }
      }

      const table = permitType === 'device' ? 'device_permits' : 'excavation_permits';
      const updates = { ...localValues };

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const operations: Promise<any>[] = [
        Promise.resolve(supabase.from(table).update(updates).eq('id', permitId)),
      ];

      if (logInserts.length > 0) {
        operations.push(Promise.resolve(supabase.from('permit_logs').insert(logInserts)));
      }

      await Promise.all(operations);
      setEditMode(false);

      // Refresh permit data
      const { data: refreshed } = await supabase.from(table).select('*').eq('id', permitId).single();
      if (refreshed) setPermit(refreshed);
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

  if (isLoading) {
    return (
      <div style={styles.container}>
        <header className="page-header">
          <Button isIconOnly size="sm" variant="ghost" onPress={() => navigateTo('/permits')}>
            <ChevronRight size={20} />
          </Button>
          <h1 className="page-title">جارٍ التحميل...</h1>
        </header>
      </div>
    );
  }

  if (!permit || !permitId) {
    return (
      <div style={styles.container}>
        <header className="page-header">
          <Button isIconOnly size="sm" variant="ghost" onPress={() => navigateTo('/permits')}>
            <ChevronRight size={20} />
          </Button>
          <h1 className="page-title">التصريح غير موجود</h1>
        </header>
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
    <div style={styles.container}>
      <header className="page-header">
        <Button isIconOnly size="sm" variant="ghost" onPress={() => navigateTo('/permits')}>
          <ChevronRight size={20} />
        </Button>
        <h1 className="page-title">{pageTitle}</h1>
        {!editMode ? (
          <Button size="sm" variant="outline" onPress={handleEdit}>
            <Edit size={16} />
            تعديل
          </Button>
        ) : (
          <div style={styles.editActions}>
            <Button size="sm" variant="outline" onPress={handleCancel}>
              <X size={16} />
              إلغاء
            </Button>
            <Button size="sm" variant="primary" onPress={handleSave} isDisabled={isSaving}>
              <Save size={16} />
              {isSaving ? 'جارٍ الحفظ...' : 'حفظ'}
            </Button>
          </div>
        )}
      </header>

      <main className="page-content" style={styles.main}>
        {/* Client Info */}
        <div className="card" style={styles.section}>
          <h2 style={styles.sectionTitle}>معلومات العميل</h2>
          <div style={styles.clientInfo}>
            <div style={styles.clientField}>
              <span style={styles.fieldLabel}>الاسم</span>
              <span style={styles.fieldValue}>{client?.name || '—'}</span>
            </div>
            <div style={styles.clientField}>
              <span style={styles.fieldLabel}>رقم القطعة</span>
              <span style={{ ...styles.fieldValue, fontVariantNumeric: 'tabular-nums' }}>
                {client?.plot_number || '—'}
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
          <div key={section.key} className="card" style={styles.section}>
            <h2 style={styles.sectionTitle}>{section.title}</h2>
            <div style={styles.checkpointGrid}>
              {section.fields.map((field) =>
                renderCheckpoint(field, FIELD_LABELS[field] || field)
              )}
            </div>
          </div>
        ))}

        {/* Financials (device only) */}
        {isDevice && (
          <div className="card" style={styles.section}>
            <h2 style={styles.sectionTitle}>المعلومات المالية</h2>
            <div style={styles.financialsGrid}>
              {['total_expense', 'paid_to_office', 'amount_due'].map((field) => (
                <div key={field} style={styles.financialItem}>
                  <span style={styles.financialLabel}>{FIELD_LABELS[field]}</span>
                  {editMode ? (
                    <input
                      type="text"
                      className="input"
                      value={localValues[field] || ''}
                      onChange={(e) => handleFieldChange(field, e.target.value)}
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

        {/* Files */}
        <div className="card" style={styles.section}>
          <PermitAttachments
            permitId={permitId}
            permitType={permitType || 'device'}
            editMode={editMode}
          />
        </div>

        {/* Activity Log */}
        <div className="card" style={styles.section}>
          <ActivityLog permitId={permitId} />
        </div>
      </main>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: '100vh',
    backgroundColor: 'var(--bg)',
  },
  main: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: 'var(--space-4)',
    maxWidth: '800px',
  },
  editActions: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-2)',
  },
  section: {
    padding: 'var(--space-5)',
  },
  sectionTitle: {
    fontSize: 'var(--text-base)',
    fontWeight: 600,
    color: 'var(--text-h)',
    margin: '0 0 var(--space-4) 0',
    paddingBottom: 'var(--space-3)',
    borderBottom: '1px solid var(--border)',
  },
  clientInfo: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: 'var(--space-4)',
  },
  clientField: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: 'var(--space-1)',
  },
  fieldLabel: {
    fontSize: 'var(--text-xs)',
    fontWeight: 400,
    color: 'var(--text)',
  },
  fieldValue: {
    fontSize: 'var(--text-base)',
    fontWeight: 600,
    color: 'var(--text-h)',
  },
  checkpointGrid: {
    display: 'flex',
    gap: 'var(--space-3)',
    flexWrap: 'wrap' as const,
  },
  financialsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: 'var(--space-4)',
  },
  financialItem: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: 'var(--space-2)',
    padding: 'var(--space-3)',
    backgroundColor: 'rgba(0,0,0,0.02)',
    borderRadius: 'var(--radius-md)',
  },
  financialLabel: {
    fontSize: 'var(--text-xs)',
    fontWeight: 400,
    color: 'var(--text)',
  },
  financialValue: {
    fontSize: 'var(--text-lg)',
    fontWeight: 600,
    color: 'var(--text-h)',
    fontVariantNumeric: 'tabular-nums',
  },
};

export default PermitDetailPage;
