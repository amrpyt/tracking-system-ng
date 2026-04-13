import { getAvailableFields } from '../../lib/csvParser';
import { CheckCircle2 } from 'lucide-react';

interface ColumnMapperProps {
  csvHeaders: string[];
  detectedMappings: Map<string, string>;
  onMappingChange: (header: string, schemaField: string | null) => void;
}

export function ColumnMapper({
  csvHeaders,
  detectedMappings,
  onMappingChange,
}: ColumnMapperProps) {
  const availableFields = getAvailableFields();

  return (
    <div style={styles.container}>
      <h3 style={styles.title}>تعيين الأعمدة</h3>
      <p style={styles.description}>
        تحقق من تعيين الأعمدة وقم بتعديلها يدوياً إذا لزم الأمر
      </p>

      <div style={styles.tableWrapper}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>عمود CSV</th>
              <th style={styles.th}>الحقل المعين</th>
              <th style={styles.th}>تغيير الحقل</th>
            </tr>
          </thead>
          <tbody>
            {csvHeaders.map((header, index) => {
              const currentMapping = detectedMappings.get(header);
              return (
                <tr key={index}>
                  <td style={styles.td}>{header}</td>
                  <td style={styles.td}>
                    {currentMapping ? (
                      <span className="badge badge-success" style={styles.mappedBadge}>
                        <CheckCircle2 size={12} />
                        {currentMapping}
                      </span>
                    ) : (
                      <span className="badge badge-neutral">تخطي</span>
                    )}
                  </td>
                  <td style={styles.td}>
                    <select
                      className="input select"
                      style={styles.select}
                      value={currentMapping || ''}
                      onChange={(e) => {
                        const value = e.target.value;
                        onMappingChange(header, value || null);
                      }}
                    >
                      <option value="">-- تخطي --</option>
                      <optgroup label="حقول العميل">
                        {availableFields.slice(0, 4).map((field) => (
                          <option key={field} value={field}>
                            {field}
                          </option>
                        ))}
                      </optgroup>
                      <optgroup label="حقول تصريح الجهاز">
                        {availableFields.slice(4, 18).map((field) => (
                          <option key={field} value={field}>
                            {field}
                          </option>
                        ))}
                      </optgroup>
                      <optgroup label="حقول تصريح الحفر">
                        {availableFields.slice(18).map((field) => (
                          <option key={field} value={field}>
                            {field}
                          </option>
                        ))}
                      </optgroup>
                    </select>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    padding: 'var(--space-4)',
  },
  title: {
    fontSize: 'var(--text-lg)',
    fontWeight: 600,
    color: 'var(--text-h)',
    marginBottom: 'var(--space-2)',
  },
  description: {
    fontSize: 'var(--text-sm)',
    color: 'var(--text)',
    marginBottom: 'var(--space-4)',
  },
  tableWrapper: {
    overflowX: 'auto' as const,
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--border)',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: 'var(--text-sm)',
  },
  th: {
    backgroundColor: 'rgba(0,0,0,0.02)',
    padding: 'var(--space-3) var(--space-4)',
    textAlign: 'right' as const,
    fontWeight: 600,
    color: 'var(--text-h)',
    borderBottom: '1px solid var(--border)',
  },
  tr: {
    borderBottom: '1px solid var(--border)',
  },
  td: {
    padding: 'var(--space-3) var(--space-4)',
    color: 'var(--text-h)',
  },
  mappedBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 'var(--space-1)',
  },
  select: {
    minWidth: '150px',
  },
};