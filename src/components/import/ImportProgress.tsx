interface ImportProgressProps {
  current: number;
  total: number;
  errors: string[];
  onComplete?: () => void;
}

export function ImportProgress({ current, total, errors }: ImportProgressProps) {
  const percentage = total > 0 ? Math.round((current / total) * 100) : 0;
  const batchSize = 100;
  const currentBatch = Math.ceil(current / batchSize);
  const totalBatches = Math.ceil(total / batchSize);

  return (
    <div style={styles.container}>
      <h3 style={styles.title}>جاري الاستيراد...</h3>

      <div style={styles.progressSection}>
        <div style={styles.progressBar}>
          <div
            style={{
              ...styles.progressFill,
              width: `${percentage}%`,
            }}
          />
        </div>
        <div style={styles.progressText}>
          <span style={styles.percentage}>{percentage}%</span>
          <span style={styles.count}>
            {current.toLocaleString()} / {total.toLocaleString()} سجل
          </span>
        </div>
      </div>

      <div style={styles.batchInfo}>
        <span style={styles.batchLabel}>الدفعة:</span>
        <span style={styles.batchValue}>
          {currentBatch} / {totalBatches}
        </span>
      </div>

      {errors.length > 0 && (
        <div style={styles.errorsSection}>
          <h4 style={styles.errorsTitle}>الأخطاء ({errors.length})</h4>
          <ul style={styles.errorsList}>
            {errors.slice(0, 10).map((error, index) => (
              <li key={index} style={styles.errorItem}>
                {error}
              </li>
            ))}
            {errors.length > 10 && (
              <li style={styles.moreErrors}>
                ... and {errors.length - 10} more errors
              </li>
            )}
          </ul>
        </div>
      )}

      {current >= total && total > 0 && (
        <div style={styles.completeSection}>
          <p style={styles.completeText}>
            تم استيراد {current.toLocaleString()} سجل بنجاح
          </p>
        </div>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    padding: '16px',
    maxWidth: '600px',
    margin: '0 auto',
  },
  title: {
    fontSize: '20px',
    fontWeight: '600',
    color: '#1a1a2e',
    marginBottom: '24px',
    textAlign: 'center',
  },
  progressSection: {
    marginBottom: '16px',
  },
  progressBar: {
    height: '12px',
    backgroundColor: '#e5e5e5',
    borderRadius: '6px',
    overflow: 'hidden',
    marginBottom: '8px',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4f46e5',
    transition: 'width 0.3s ease',
    borderRadius: '6px',
  },
  progressText: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  percentage: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#4f46e5',
  },
  count: {
    fontSize: '14px',
    color: '#6b6375',
  },
  batchInfo: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '8px',
    padding: '12px',
    backgroundColor: '#f8f9fa',
    borderRadius: '8px',
    marginBottom: '16px',
  },
  batchLabel: {
    fontSize: '14px',
    color: '#6b6375',
  },
  batchValue: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#1a1a2e',
  },
  errorsSection: {
    marginTop: '24px',
    padding: '16px',
    backgroundColor: '#fef2f2',
    borderRadius: '8px',
    border: '1px solid #fecaca',
  },
  errorsTitle: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#991b1b',
    marginBottom: '8px',
  },
  errorsList: {
    listStyle: 'none',
    padding: 0,
    margin: 0,
    maxHeight: '150px',
    overflowY: 'auto',
  },
  errorItem: {
    fontSize: '12px',
    color: '#991b1b',
    padding: '4px 0',
    borderBottom: '1px solid #fecaca',
  },
  moreErrors: {
    fontSize: '12px',
    color: '#6b6375',
    fontStyle: 'italic',
    padding: '4px 0',
  },
  completeSection: {
    marginTop: '24px',
    padding: '16px',
    backgroundColor: '#dcfce7',
    borderRadius: '8px',
    textAlign: 'center',
  },
  completeText: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#166534',
  },
};