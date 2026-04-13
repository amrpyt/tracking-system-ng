import { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Loader2, Check } from 'lucide-react';

interface ClientFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function ClientForm({ onSuccess, onCancel }: ClientFormProps) {
  const [name, setName] = useState('');
  const [plotNumber, setPlotNumber] = useState('');
  const [area, setArea] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = 'الاسم مطلوب';
    }
    if (!plotNumber.trim()) {
      newErrors.plotNumber = 'رقم القطعة مطلوب';
    }
    if (!area.trim()) {
      newErrors.area = 'المنطقة مطلوبة';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage(null);

    if (!validate()) {
      return;
    }

    setIsLoading(true);

    try {
      const { error } = await supabase.from('clients').insert({
        name: name.trim(),
        plot_number: plotNumber.trim(),
        area: area.trim(),
        notes: notes.trim(),
      });

      if (error) throw error;

      setSuccessMessage('تم حفظ بيانات العميل بنجاح');

      setName('');
      setPlotNumber('');
      setArea('');
      setNotes('');
      setErrors({});

      setTimeout(() => {
        onSuccess?.();
      }, 1500);
    } catch {
      setErrors({ _form: 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={styles.form} dir="rtl">
      <h2 style={styles.title}>إضافة عميل جديد</h2>

      {successMessage && (
        <div style={styles.successBanner} className="badge badge-success" role="alert">
          <Check size={16} />
          {successMessage}
        </div>
      )}

      {errors._form && (
        <div style={styles.errorBanner} role="alert">
          {errors._form}
        </div>
      )}

      <div style={styles.field}>
        <label htmlFor="name" style={styles.label}>
          الاسم
        </label>
        <input
          id="name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className={`input ${errors.name ? 'input-error' : ''}`}
          placeholder="اسم العميل"
          autoComplete="name"
        />
        {errors.name && <span style={styles.fieldError}>{errors.name}</span>}
      </div>

      <div style={styles.field}>
        <label htmlFor="plotNumber" style={styles.label}>
          رقم القطعة
        </label>
        <input
          id="plotNumber"
          type="text"
          value={plotNumber}
          onChange={(e) => setPlotNumber(e.target.value)}
          required
          className={`input ${errors.plotNumber ? 'input-error' : ''}`}
          placeholder="رقم القطعة"
          autoComplete="off"
        />
        {errors.plotNumber && (
          <span style={styles.fieldError}>{errors.plotNumber}</span>
        )}
      </div>

      <div style={styles.field}>
        <label htmlFor="area" style={styles.label}>
          المنطقة
        </label>
        <input
          id="area"
          type="text"
          value={area}
          onChange={(e) => setArea(e.target.value)}
          required
          className={`input ${errors.area ? 'input-error' : ''}`}
          placeholder="المنطقة"
          autoComplete="off"
        />
        {errors.area && <span style={styles.fieldError}>{errors.area}</span>}
      </div>

      <div style={styles.field}>
        <label htmlFor="notes" style={styles.label}>
          ملاحظات
        </label>
        <textarea
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="input textarea"
          placeholder="ملاحظات إضافية (اختياري)"
          rows={3}
        />
      </div>

      <div style={styles.buttonGroup}>
        <button
          type="submit"
          className="btn btn-secondary"
          disabled={isLoading}
          style={{ flex: 1 }}
        >
          {isLoading ? (
            <>
              <Loader2 size={16} style={{ animation: 'spin 0.8s linear infinite' }} />
              جارٍ الحفظ...
            </>
          ) : (
            'حفظ'
          )}
        </button>
        {onCancel && (
          <button
            type="button"
            className="btn btn-outline"
            onClick={onCancel}
            disabled={isLoading}
            style={{ flex: 1 }}
          >
            إلغاء
          </button>
        )}
      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </form>
  );
}

const styles: Record<string, React.CSSProperties> = {
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-5)',
    width: '100%',
  },
  title: {
    fontSize: 'var(--text-xl)',
    fontWeight: 700,
    color: 'var(--text-h)',
    margin: 0,
    paddingBottom: 'var(--space-4)',
    borderBottom: '1px solid var(--border)',
  },
  successBanner: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-2)',
    padding: 'var(--space-3) var(--space-4)',
    fontSize: 'var(--text-sm)',
    fontWeight: 500,
  },
  errorBanner: {
    padding: 'var(--space-3) var(--space-4)',
    backgroundColor: 'var(--error-bg)',
    border: '1px solid var(--error-border)',
    borderRadius: 'var(--radius-md)',
    color: 'var(--error)',
    fontSize: 'var(--text-sm)',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-2)',
  },
  label: {
    fontSize: 'var(--text-sm)',
    fontWeight: 600,
    color: 'var(--text-h)',
    textAlign: 'right' as const,
  },
  fieldError: {
    fontSize: 'var(--text-xs)',
    color: 'var(--error)',
    textAlign: 'right' as const,
  },
  buttonGroup: {
    display: 'flex',
    gap: 'var(--space-3)',
    marginTop: 'var(--space-2)',
  },
};

export default ClientForm;
