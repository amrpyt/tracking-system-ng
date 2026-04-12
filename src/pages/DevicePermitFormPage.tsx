import { useState, useEffect } from 'react';
import { clientDb } from '../lib/clientDb';
import { id } from '@instantdb/react';

interface DevicePermitFormPageProps {
  id?: string;
  onNavigate?: (path: string) => void;
}

interface DevicePermitFormData {
  clientId: string;
  // Insurance
  insuranceSubmit: string;
  insuranceReceive: string;
  insuranceDate: string;
  insurancePayment: string;
  // Water meter
  waterMeterSubmit: string;
  waterMeterPayment: string;
  // Supervision
  supervisionSubmit: string;
  supervisionReceive: string;
  supervisionExport: string;
  // Mining
  miningSubmit: string;
  miningPayment: string;
  // Financials
  totalExpense: string;
  paidToOffice: string;
  amountDue: string;
}

const emptyForm: DevicePermitFormData = {
  clientId: '',
  insuranceSubmit: '',
  insuranceReceive: '',
  insuranceDate: '',
  insurancePayment: '',
  waterMeterSubmit: '',
  waterMeterPayment: '',
  supervisionSubmit: '',
  supervisionReceive: '',
  supervisionExport: '',
  miningSubmit: '',
  miningPayment: '',
  totalExpense: '',
  paidToOffice: '',
  amountDue: '',
};

export function DevicePermitFormPage({ id: permitId, onNavigate }: DevicePermitFormPageProps) {
  const isEditMode = Boolean(permitId);

  const [formData, setFormData] = useState<DevicePermitFormData>(emptyForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Query all clients for selector
  const { data: clientsData } = clientDb.useQuery({ clients: {} });

  // Query existing permit if editing
  const { data: permitData } = clientDb.useQuery(
    isEditMode
      ? { devicePermits: { $: { where: { id: permitId } } } }
      : { devicePermits: [] },
    { allow: [] }
  );

  useEffect(() => {
    if (isEditMode && permitData?.devicePermits?.[0]) {
      const permit = permitData.devicePermits[0];
      setFormData({
        clientId: permit.clientId || '',
        insuranceSubmit: permit.insuranceSubmit || '',
        insuranceReceive: permit.insuranceReceive || '',
        insuranceDate: permit.insuranceDate || '',
        insurancePayment: permit.insurancePayment || '',
        waterMeterSubmit: permit.waterMeterSubmit || '',
        waterMeterPayment: permit.waterMeterPayment || '',
        supervisionSubmit: permit.supervisionSubmit || '',
        supervisionReceive: permit.supervisionReceive || '',
        supervisionExport: permit.supervisionExport || '',
        miningSubmit: permit.miningSubmit || '',
        miningPayment: permit.miningPayment || '',
        totalExpense: permit.totalExpense || '',
        paidToOffice: permit.paidToOffice || '',
        amountDue: permit.amountDue || '',
      });
    }
  }, [isEditMode, permitData]);

  const handleChange = (field: keyof DevicePermitFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const navigateTo = (path: string) => {
    if (onNavigate) {
      onNavigate(path);
    } else {
      window.location.hash = path;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.clientId) {
      setError('يرجى اختيار العميل');
      return;
    }
    setError(null);
    setIsSubmitting(true);

    try {
      if (isEditMode && permitId) {
        // Partial update using merge
        clientDb.transact(
          clientDb.tx.devicePermits[permitId].merge(formData)
        );
      } else {
        // Create new permit
        clientDb.transact(
          clientDb.tx.devicePermits[id()].create(formData)
        );
      }
      navigateTo('/permits');
    } catch (err) {
      setError('حدث خطأ أثناء حفظ التصريح. يرجى المحاولة مرة أخرى.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const clients = clientsData?.clients || [];
  const pageTitle = isEditMode ? 'تعديل تصريح جهاز' : 'إضافة تصريح جهاز';

  return (
    <div style={styles.container} dir="rtl">
      <header style={styles.header}>
        <button onClick={() => navigateTo('/permits')} style={styles.backButton}>
          العودة
        </button>
        <h1 style={styles.title}>{pageTitle}</h1>
      </header>

      <main style={styles.main}>
        <form onSubmit={handleSubmit} style={styles.form}>
          {error && <div style={styles.errorBanner}>{error}</div>}

          {/* Client Selector */}
          <div style={styles.section}>
            <h2 style={styles.sectionTitle}>العميل</h2>
            <div style={styles.field}>
              <label style={styles.label}>اختر العميل *</label>
              <select
                value={formData.clientId}
                onChange={(e) => handleChange('clientId', e.target.value)}
                required
                style={styles.select}
              >
                <option value="">— اختر عميل —</option>
                {clients.map((client: any) => (
                  <option key={client.id} value={client.id}>
                    {client.name} | {client.plotNumber} | {client.area}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Insurance Section */}
          <div style={styles.section}>
            <h2 style={styles.sectionTitle}>التأمينات</h2>
            <div style={styles.grid2}>
              <div style={styles.field}>
                <label style={styles.label}>تقديم التأمين</label>
                <input
                  type="text"
                  value={formData.insuranceSubmit}
                  onChange={(e) => handleChange('insuranceSubmit', e.target.value)}
                  style={styles.input}
                  placeholder="تم / ت / التاريخ"
                />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>استلام التأمين</label>
                <input
                  type="text"
                  value={formData.insuranceReceive}
                  onChange={(e) => handleChange('insuranceReceive', e.target.value)}
                  style={styles.input}
                  placeholder="تم / ت / التاريخ"
                />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>تاريخ تقديم التأمين</label>
                <input
                  type="text"
                  value={formData.insuranceDate}
                  onChange={(e) => handleChange('insuranceDate', e.target.value)}
                  style={styles.input}
                  placeholder="التاريخ"
                />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>دفع رسوم التأمين</label>
                <input
                  type="text"
                  value={formData.insurancePayment}
                  onChange={(e) => handleChange('insurancePayment', e.target.value)}
                  style={styles.input}
                  placeholder="تم / ت / التاريخ"
                />
              </div>
            </div>
          </div>

          {/* Water Meter Section */}
          <div style={styles.section}>
            <h2 style={styles.sectionTitle}>عداد المياه</h2>
            <div style={styles.grid2}>
              <div style={styles.field}>
                <label style={styles.label}>تقديم عداد المياه</label>
                <input
                  type="text"
                  value={formData.waterMeterSubmit}
                  onChange={(e) => handleChange('waterMeterSubmit', e.target.value)}
                  style={styles.input}
                  placeholder="تم / ت / التاريخ"
                />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>دفع عداد المياه</label>
                <input
                  type="text"
                  value={formData.waterMeterPayment}
                  onChange={(e) => handleChange('waterMeterPayment', e.target.value)}
                  style={styles.input}
                  placeholder="تم / ت / التاريخ"
                />
              </div>
            </div>
          </div>

          {/* Supervision Section */}
          <div style={styles.section}>
            <h2 style={styles.sectionTitle}>شهادة الإشراف</h2>
            <div style={styles.grid2}>
              <div style={styles.field}>
                <label style={styles.label}>تقديم الإشراف</label>
                <input
                  type="text"
                  value={formData.supervisionSubmit}
                  onChange={(e) => handleChange('supervisionSubmit', e.target.value)}
                  style={styles.input}
                  placeholder="تم / ت / التاريخ"
                />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>استلام الإشراف</label>
                <input
                  type="text"
                  value={formData.supervisionReceive}
                  onChange={(e) => handleChange('supervisionReceive', e.target.value)}
                  style={styles.input}
                  placeholder="تم / ت / التاريخ"
                />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>تصدير الإشراف</label>
                <input
                  type="text"
                  value={formData.supervisionExport}
                  onChange={(e) => handleChange('supervisionExport', e.target.value)}
                  style={styles.input}
                  placeholder="تم / ت / التاريخ"
                />
              </div>
            </div>
          </div>

          {/* Mining Section */}
          <div style={styles.section}>
            <h2 style={styles.sectionTitle}>تصريح التعدين</h2>
            <div style={styles.grid2}>
              <div style={styles.field}>
                <label style={styles.label}>تقديم التعدين</label>
                <input
                  type="text"
                  value={formData.miningSubmit}
                  onChange={(e) => handleChange('miningSubmit', e.target.value)}
                  style={styles.input}
                  placeholder="تم / ت / التاريخ"
                />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>دفع رسوم التعدين</label>
                <input
                  type="text"
                  value={formData.miningPayment}
                  onChange={(e) => handleChange('miningPayment', e.target.value)}
                  style={styles.input}
                  placeholder="تم / ت / التاريخ"
                />
              </div>
            </div>
          </div>

          {/* Financials Section */}
          <div style={styles.section}>
            <h2 style={styles.sectionTitle}>المعلومات المالية</h2>
            <div style={styles.grid3}>
              <div style={styles.field}>
                <label style={styles.label}>إجمالي المصروفات</label>
                <input
                  type="text"
                  value={formData.totalExpense}
                  onChange={(e) => handleChange('totalExpense', e.target.value)}
                  style={styles.input}
                  placeholder="المبلغ"
                />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>المدفوع للمكتب</label>
                <input
                  type="text"
                  value={formData.paidToOffice}
                  onChange={(e) => handleChange('paidToOffice', e.target.value)}
                  style={styles.input}
                  placeholder="المبلغ"
                />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>المبلغ المستحق</label>
                <input
                  type="text"
                  value={formData.amountDue}
                  onChange={(e) => handleChange('amountDue', e.target.value)}
                  style={styles.input}
                  placeholder="المبلغ"
                />
              </div>
            </div>
          </div>

          <div style={styles.actions}>
            <button
              type="button"
              onClick={() => navigateTo('/permits')}
              style={styles.cancelButton}
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              style={{
                ...styles.submitButton,
                opacity: isSubmitting ? 0.7 : 1,
              }}
            >
              {isSubmitting ? 'جارٍ الحفظ...' : 'حفظ'}
            </button>
          </div>
        </form>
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
    fontSize: '20px',
    fontWeight: 600,
    color: '#08060d',
    margin: 0,
  },
  main: {
    padding: '24px',
    maxWidth: '800px',
    margin: '0 auto',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  errorBanner: {
    padding: '12px 16px',
    backgroundColor: '#FEF2F2',
    border: '1px solid #DC2626',
    borderRadius: '8px',
    color: '#DC2626',
    fontSize: '14px',
    textAlign: 'right',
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
  grid2: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '16px',
  },
  grid3: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '16px',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    fontSize: '14px',
    fontWeight: 400,
    color: '#374151',
    textAlign: 'right',
  },
  input: {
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
  select: {
    padding: '10px 12px',
    fontSize: '16px',
    border: '1px solid #E5E4E7',
    borderRadius: '8px',
    backgroundColor: '#FFFFFF',
    color: '#08060d',
    outline: 'none',
    textAlign: 'right',
    fontFamily: 'inherit',
    cursor: 'pointer',
  },
  actions: {
    display: 'flex',
    justifyContent: 'flex-start',
    gap: '12px',
    paddingTop: '8px',
  },
  cancelButton: {
    padding: '12px 20px',
    fontSize: '16px',
    fontWeight: 500,
    color: '#6B7280',
    backgroundColor: '#FFFFFF',
    border: '1px solid #E5E4E7',
    borderRadius: '8px',
    cursor: 'pointer',
  },
  submitButton: {
    padding: '12px 24px',
    fontSize: '16px',
    fontWeight: 600,
    color: '#FFFFFF',
    backgroundColor: '#2563EB',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
  },
};

export default DevicePermitFormPage;
