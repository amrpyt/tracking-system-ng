import { getAvailableFields } from '../../lib/csvParser';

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
      <h3 style={styles.title}>تعيين الأعمدة (Column Mapping)</h3>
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
                <tr key={index} style={styles.tr}>
                  <td style={styles.td}>{header}</td>
                  <td style={styles.td}>
                    {currentMapping ? (
                      <span style={styles.mappedBadge}>{currentMapping}</span>
                    ) : (
                      <span style={styles.skipBadge}>تخطي</span>
                    )}
                  </td>
                  <td style={styles.td}>
                    <select
                      value={currentMapping || ''}
                      onChange={(e) => {
                        const value = e.target.value;
                        onMappingChange(header, value || null);
                      }}
                      style={styles.select}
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
    padding: '16px',
  },
  title: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#1a1a2e',
    marginBottom: '8px',
  },
  description: {
    fontSize: '14px',
    color: '#6b6375',
    marginBottom: '16px',
  },
  tableWrapper: {
    overflowX: 'auto',
    borderRadius: '8px',
    border: '1px solid #e5e5e5',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '14px',
  },
  th: {
    backgroundColor: '#f8f9fa',
    padding: '12px 16px',
    textAlign: 'right',
    fontWeight: '600',
    color: '#1a1a2e',
    borderBottom: '1px solid #e5e5e5',
  },
  tr: {
    borderBottom: '1px solid #e5e5e5',
  },
  td: {
    padding: '12px 16px',
    color: '#1a1a2e',
  },
  mappedBadge: {
    display: 'inline-block',
    padding: '4px 8px',
    backgroundColor: '#dcfce7',
    color: '#166534',
    borderRadius: '4px',
    fontSize: '12px',
    fontWeight: '500',
  },
  skipBadge: {
    display: 'inline-block',
    padding: '4px 8px',
    backgroundColor: '#f3f4f6',
    color: '#6b6375',
    borderRadius: '4px',
    fontSize: '12px',
  },
  select: {
    padding: '8px 12px',
    borderRadius: '6px',
    border: '1px solid #e5e5e5',
    fontSize: '14px',
    color: '#1a1a2e',
    backgroundColor: '#fff',
    cursor: 'pointer',
    minWidth: '150px',
  },
};