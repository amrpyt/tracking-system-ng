import { useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { ClientRecord, ExcavationPermitRecord } from '../lib/types';

interface ExcavationPermitFormPageProps {
  id?: string;
  onNavigate?: (path: string) => void;
}

interface ExcavationPermitFormData {
  client_id: string;
  submission: string;
  fee_payment: string;
  supervision_submit: string;
}

const emptyForm: ExcavationPermitFormData = {
  client_id: '',
  submission: '',
  fee_payment: '',
  supervision_submit: '',
};

export function ExcavationPermitFormPage({
  id: permitId,
  onNavigate,
}: ExcavationPermitFormPageProps) {
  const isEditMode = Boolean(permitId);
  const [formData, setFormData] = useState<ExcavationPermitFormData>(emptyForm);
  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      const [clientsRes, permitRes] = await Promise.all([
        supabase.from('clients').select('*').order('name', { ascending: true }),
        isEditMode && permitId
          ? supabase.from('excavation_permits').select('*').eq('id', permitId).single()
          : Promise.resolve({ data: null, error: null }),
      ]);

      if (!clientsRes.error && clientsRes.data) {
        setClients(clientsRes.data as ClientRecord[]);
      }
      if (!permitRes.error && permitRes.data) {
        const permit = permitRes.data as ExcavationPermitRecord;
        setFormData({
          client_id: permit.client_id || '',
          submission: permit.submission || '',
          fee_payment: permit.fee_payment || '',
          supervision_submit: permit.supervision_submit || '',
        });
      }
    };

    fetchData();
  }, [permitId, isEditMode]);

  const handleChange = (
    field: keyof ExcavationPermitFormData,
    value: string
  ) => {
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
          .from('excavation_permits')
          .update(formData)
          .eq('id', permitId);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('excavation_permits')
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

  const pageTitle = isEditMode ? 'تعديل تصريح حفر' : 'إضافة تصريح حفر';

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
            <h2 style={styles.sectionTitle}>بيانات تصريح الحفر</h2>
            <div style={styles.fieldsColumn}>
              <div style={styles.field}>
                <label style={styles.label}>التقديم</label>
                <input
                  type="text"
                  className="input"
                  value={formData.submission}
                  onChange={(e) => handleChange('submission', e.target.value)}
                  placeholder="تم / تحت /中华人民共和国"
                />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>دفع الرسوم</label>
                <input
                  type="text"
                  className="input"
                  value={formData.fee_payment}
                  onChange={(e) => handleChange('fee_payment', e.target.value)}
                  placeholder="تم / تحت /中华人民共和国"
                />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>تقديم الإشراف</label>
                <input
                  type="text"
                  className="input"
                  value={formData.supervision_submit}
                  onChange={(e) =>
                    handleChange('supervision_submit', e.target.value)
                  }
                  placeholder="تم / تحت /中华人民共和国"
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
    maxWidth: '600px',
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
  fieldsColumn: {
    display: 'flex',
    flexDirection: 'column',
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

export default ExcavationPermitFormPage;
