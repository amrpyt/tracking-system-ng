import { useState } from 'react';
import { clientDb } from '../../../lib/clientDb';
import { id } from '@instantdb/react';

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
      clientDb.transact(
        clientDb.tx.clients[id()].create({
          name: name.trim(),
          plotNumber: plotNumber.trim(),
          area: area.trim(),
          notes: notes.trim(),
        })
      );

      setSuccessMessage('تم حفظ بيانات العميل بنجاح');

      // Reset form
      setName('');
      setPlotNumber('');
      setArea('');
      setNotes('');
      setErrors({});

      // Notify parent and close after delay
      setTimeout(() => {
        onSuccess?.();
      }, 1500);
    } catch (err) {
      setErrors({ _form: 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.' });
    } finally {
      setIsLoading(false);
    }
  };

  const inputStyle = (fieldName: string): React.CSSProperties => ({
    ...styles.input,
    borderColor: errors[fieldName] ? '#DC2626' : '#E5E4E7',
  });

  return (
    <form onSubmit={handleSubmit} style={styles.form} dir="rtl">
      <h2 style={styles.title}>إضافة عميل جديد</h2>

      {successMessage && (
        <div style={styles.successBanner} role="alert">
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
          style={inputStyle('name')}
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
          style={inputStyle('plotNumber')}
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
          style={inputStyle('area')}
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
          style={{ ...styles.input, ...styles.textarea }}
          placeholder="ملاحظات إضافية (اختياري)"
          rows={3}
        />
      </div>

      <div style={styles.buttonGroup}>
        <button
          type="submit"
          style={styles.submitButton}
          disabled={isLoading}
        >
          {isLoading ? 'جارٍ الحفظ...' : 'حفظ'}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            style={styles.cancelButton}
            disabled={isLoading}
          >
            إلغاء
          </button>
        )}
      </div>
    </form>
  );
}

const styles: Record<string, React.CSSProperties> = {
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    width: '100%',
    maxWidth: '400px',
    backgroundColor: '#FFFFFF',
    padding: '16px',
    borderRadius: '12px',
  },
  title: {
    fontSize: '20px',
    fontWeight: 600,
    color: '#08060d',
    margin: '0 0 8px 0',
    textAlign: 'right' as const,
  },
  successBanner: {
    padding: '12px 16px',
    backgroundColor: '#F0FDF4',
    border: '1px solid #16A34A',
    borderRadius: '8px',
    color: '#16A34A',
    fontSize: '14px',
    textAlign: 'right' as const,
  },
  errorBanner: {
    padding: '12px 16px',
    backgroundColor: '#FEF2F2',
    border: '1px solid #DC2626',
    borderRadius: '8px',
    color: '#DC2626',
    fontSize: '14px',
    textAlign: 'right' as const,
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    fontSize: '14px',
    fontWeight: 400,
    color: '#08060d',
    textAlign: 'right' as const,
  },
  input: {
    padding: '10px 12px',
    fontSize: '16px',
    border: '1px solid #E5E4E7',
    borderRadius: '8px',
    backgroundColor: '#FFFFFF',
    color: '#08060d',
    outline: 'none',
    transition: 'border-color 0.15s, box-shadow 0.15s',
    textAlign: 'right' as const,
    fontFamily: 'inherit',
  },
  textarea: {
    resize: 'vertical' as const,
    minHeight: '80px',
  },
  fieldError: {
    fontSize: '12px',
    color: '#DC2626',
    textAlign: 'right' as const,
    marginTop: '2px',
  },
  buttonGroup: {
    display: 'flex',
    gap: '12px',
    marginTop: '8px',
  },
  submitButton: {
    flex: 1,
    padding: '12px 16px',
    fontSize: '16px',
    fontWeight: 600,
    color: '#FFFFFF',
    backgroundColor: '#2563EB',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    opacity: 1,
    transition: 'background-color 0.15s',
  },
  cancelButton: {
    flex: 1,
    padding: '12px 16px',
    fontSize: '16px',
    fontWeight: 600,
    color: '#6b6375',
    backgroundColor: '#F1F1F1',
    border: '1px solid #E5E4E7',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'background-color 0.15s',
  },
};

export default ClientForm;
