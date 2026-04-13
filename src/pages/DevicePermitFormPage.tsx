import { useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { ClientRecord, DevicePermitRecord } from '../lib/types';

interface DevicePermitFormPageProps {
  id?: string;
  onNavigate?: (path: string) => void;
}

interface DevicePermitFormData {
  client_id: string;
  insurance_submit: string;
  insurance_receive: string;
  insurance_date: string;
  insurance_payment: string;
  water_meter_submit: string;
  water_meter_payment: string;
  supervision_submit: string;
  supervision_receive: string;
  supervision_export: string;
  mining_submit: string;
  mining_payment: string;
  total_expense: string;
  paid_to_office: string;
  amount_due: string;
}

const emptyForm: DevicePermitFormData = {
  client_id: '',
  insurance_submit: '',
  insurance_receive: '',
  insurance_date: '',
  insurance_payment: '',
  water_meter_submit: '',
  water_meter_payment: '',
  supervision_submit: '',
  supervision_receive: '',
  supervision_export: '',
  mining_submit: '',
  mining_payment: '',
  total_expense: '',
  paid_to_office: '',
  amount_due: '',
};

export function DevicePermitFormPage({
  id: permitId,
  onNavigate,
}: DevicePermitFormPageProps) {
  const isEditMode = Boolean(permitId);
  const [formData, setFormData] = useState<DevicePermitFormData>(emptyForm);
  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      const [clientsRes, permitRes] = await Promise.all([
        supabase.from('clients').select('*').order('name', { ascending: true }),
        isEditMode && permitId
          ? supabase.from('device_permits').select('*').eq('id', permitId).single()
          : Promise.resolve({ data: null, error: null }),
      ]);

      if (!clientsRes.error && clientsRes.data) {
        setClients(clientsRes.data as ClientRecord[]);
      }
      if (!permitRes.error && permitRes.data) {
        const permit = permitRes.data as DevicePermitRecord;
        setFormData({
          client_id: permit.client_id || '',
          insurance_submit: permit.insurance_submit || '',
          insurance_receive: permit.insurance_receive || '',
          insurance_date: permit.insurance_date || '',
          insurance_payment: permit.insurance_payment || '',
          water_meter_submit: permit.water_meter_submit || '',
          water_meter_payment: permit.water_meter_payment || '',
          supervision_submit: permit.supervision_submit || '',
          supervision_receive: permit.supervision_receive || '',
          supervision_export: permit.supervision_export || '',
          mining_submit: permit.mining_submit || '',
          mining_payment: permit.mining_payment || '',
          total_expense: permit.total_expense || '',
          paid_to_office: permit.paid_to_office || '',
          amount_due: permit.amount_due || '',
        });
      }
    };

    fetchData();
  }, [permitId, isEditMode]);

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
    if (!formData.client_id) {
      setError('يرجى اختيار العميل');
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      if (isEditMode && permitId) {
        const { error } = await supabase
          .from('device_permits')
          .update(formData)
          .eq('id', permitId);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('device_permits')
          .insert(formData);
        if (error) throw error;
      }
      navigateTo('/permits');
    } catch {
      setError('حدث خطأ أثناء حفظ التصريح. يرجى المحاولة مرة أخرى.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const pageTitle = isEditMode ? 'تعديل تصريح جهاز' : 'إضافة تصريح جهاز';

  return (
    <div style={styles.container} dir="rtl">
      <header className="page-header">
        <button className="btn btn-ghost" onClick={() => navigateTo('/permits')}>
          <ChevronRight size={20} />
        </button>
        <h1 className="page-title">{pageTitle}</h1>
      </header>

      <main className="page-content">
        <form onSubmit={handleSubmit} style={styles.form}>
          {error && <div className="alert alert-error">{error}</div>}

          <div className="card" style={styles.section}>
            <h2 style={styles.sectionTitle}>العميل</h2>
            <div style={styles.field}>
              <label style={styles.label}>اختر العميل *</label>
              <select
                className="input select"
                value={formData.client_id}
                onChange={(e) => handleChange('client_id', e.target.value)}
                required
              >
                <option value="">— اختر عميلا —</option>
                {clients.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.name} | {client.plot_number} | {client.area}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="card" style={styles.section}>
            <h2 style={styles.sectionTitle}>التأمينات</h2>
            <div style={styles.grid2}>
              <div style={styles.field}>
                <label style={styles.label}>تقديم التأمين</label>
                <input
                  type="text"
                  className="input"
                  value={formData.insurance_submit}
                  onChange={(e) => handleChange('insurance_submit', e.target.value)}
                  placeholder="تم / تحت /中华人民共和国"
                />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>استلام التأمين</label>
                <input
                  type="text"
                  className="input"
                  value={formData.insurance_receive}
                  onChange={(e) => handleChange('insurance_receive', e.target.value)}
                  placeholder="تم / تحت /中华人民共和国"
                />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>تاريخ تقديم التأمين</label>
                <input
                  type="text"
                  className="input"
                  value={formData.insurance_date}
                  onChange={(e) => handleChange('insurance_date', e.target.value)}
                  placeholder="التاريخ"
                />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>دفع رسوم التأمين</label>
                <input
                  type="text"
                  className="input"
                  value={formData.insurance_payment}
                  onChange={(e) => handleChange('insurance_payment', e.target.value)}
                  placeholder="تم / تحت /中华人民共和国"
                />
              </div>
            </div>
          </div>

          <div className="card" style={styles.section}>
            <h2 style={styles.sectionTitle}>عداد المياه</h2>
            <div style={styles.grid2}>
              <div style={styles.field}>
                <label style={styles.label}>تقديم عداد المياه</label>
                <input
                  type="text"
                  className="input"
                  value={formData.water_meter_submit}
                  onChange={(e) => handleChange('water_meter_submit', e.target.value)}
                  placeholder="تم / تحت /中华人民共和国"
                />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>دفع عداد المياه</label>
                <input
                  type="text"
                  className="input"
                  value={formData.water_meter_payment}
                  onChange={(e) => handleChange('water_meter_payment', e.target.value)}
                  placeholder="تم / تحت /中华人民共和国"
                />
              </div>
            </div>
          </div>

          <div className="card" style={styles.section}>
            <h2 style={styles.sectionTitle}>شهادة الإشراف</h2>
            <div style={styles.grid2}>
              <div style={styles.field}>
                <label style={styles.label}>تقديم الإشراف</label>
                <input
                  type="text"
                  className="input"
                  value={formData.supervision_submit}
                  onChange={(e) => handleChange('supervision_submit', e.target.value)}
                  placeholder="تم / تحت /中华人民共和国"
                />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>استلام الإشراف</label>
                <input
                  type="text"
                  className="input"
                  value={formData.supervision_receive}
                  onChange={(e) => handleChange('supervision_receive', e.target.value)}
                  placeholder="تم / تحت /中华人民共和国"
                />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>تصدير الإشراف</label>
                <input
                  type="text"
                  className="input"
                  value={formData.supervision_export}
                  onChange={(e) => handleChange('supervision_export', e.target.value)}
                  placeholder="تم / تحت /中华人民共和国"
                />
              </div>
            </div>
          </div>

          <div className="card" style={styles.section}>
            <h2 style={styles.sectionTitle}>تصريح التعدين</h2>
            <div style={styles.grid2}>
              <div style={styles.field}>
                <label style={styles.label}>تقديم التعدين</label>
                <input
                  type="text"
                  className="input"
                  value={formData.mining_submit}
                  onChange={(e) => handleChange('mining_submit', e.target.value)}
                  placeholder="تم / تحت /中华人民共和国"
                />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>دفع رسوم التعدين</label>
                <input
                  type="text"
                  className="input"
                  value={formData.mining_payment}
                  onChange={(e) => handleChange('mining_payment', e.target.value)}
                  placeholder="تم / تحت /中华人民共和国"
                />
              </div>
            </div>
          </div>

          <div className="card" style={styles.section}>
            <h2 style={styles.sectionTitle}>المعلومات المالية</h2>
            <div style={styles.grid3}>
              <div style={styles.field}>
                <label style={styles.label}>إجمالي المصروفات</label>
                <input
                  type="text"
                  className="input"
                  value={formData.total_expense}
                  onChange={(e) => handleChange('total_expense', e.target.value)}
                  placeholder="المبلغ"
                />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>المدفوع للمكتب</label>
                <input
                  type="text"
                  className="input"
                  value={formData.paid_to_office}
                  onChange={(e) => handleChange('paid_to_office', e.target.value)}
                  placeholder="المبلغ"
                />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>المبلغ المستحق</label>
                <input
                  type="text"
                  className="input"
                  value={formData.amount_due}
                  onChange={(e) => handleChange('amount_due', e.target.value)}
                  placeholder="المبلغ"
                />
              </div>
            </div>
          </div>

          <div style={styles.actions}>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => navigateTo('/permits')}
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting}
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
    backgroundColor: 'var(--bg)',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-4)',
    maxWidth: '800px',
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
  grid2: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: 'var(--space-4)',
  },
  grid3: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: 'var(--space-4)',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-1)',
  },
  label: {
    fontSize: 'var(--text-xs)',
    fontWeight: 400,
    color: 'var(--text)',
  },
  actions: {
    display: 'flex',
    justifyContent: 'flex-start',
    gap: 'var(--space-3)',
    paddingTop: 'var(--space-2)',
  },
};

export default DevicePermitFormPage;
