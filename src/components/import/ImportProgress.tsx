interface ImportProgressProps {
  current: number;
  total: number;
  errors: string[];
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
        <div className="progress-bar" style={styles.progressBar}>
          <div
            className="progress-bar-fill"
            style={{ width: `${percentage}%` }}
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
        <span className="badge badge-neutral">الدفعة:</span>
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
    padding: 'var(--space-4)',
    maxWidth: '600px',
    margin: '0 auto',
  },
  title: {
    fontSize: 'var(--text-xl)',
    fontWeight: 600,
    color: 'var(--text-h)',
    marginBottom: 'var(--space-6)',
    textAlign: 'center' as const,
  },
  progressSection: {
    marginBottom: 'var(--space-4)',
  },
  progressBar: {
    marginBottom: 'var(--space-2)',
  },
  progressText: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  percentage: {
    fontSize: 'var(--text-2xl)',
    fontWeight: 700,
    color: 'var(--accent)',
  },
  count: {
    fontSize: 'var(--text-sm)',
    color: 'var(--text)',
  },
  batchInfo: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 'var(--space-2)',
    padding: 'var(--space-3)',
    backgroundColor: 'rgba(0,0,0,0.03)',
    borderRadius: 'var(--radius-md)',
    marginBottom: 'var(--space-4)',
  },
  batchValue: {
    fontSize: 'var(--text-sm)',
    fontWeight: 600,
    color: 'var(--text-h)',
  },
  errorsSection: {
    marginTop: 'var(--space-6)',
    padding: 'var(--space-4)',
    backgroundColor: 'var(--error-bg)',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--error-border)',
  },
  errorsTitle: {
    fontSize: 'var(--text-sm)',
    fontWeight: 600,
    color: 'var(--error)',
    marginBottom: 'var(--space-2)',
  },
  errorsList: {
    listStyle: 'none',
    padding: 0,
    margin: 0,
    maxHeight: '150px',
    overflowY: 'auto' as const,
  },
  errorItem: {
    fontSize: 'var(--text-xs)',
    color: 'var(--error)',
    padding: 'var(--space-1) 0',
    borderBottom: '1px solid var(--error-border)',
  },
  moreErrors: {
    fontSize: 'var(--text-xs)',
    color: 'var(--text)',
    fontStyle: 'italic' as const,
    padding: 'var(--space-1) 0',
  },
  completeSection: {
    marginTop: 'var(--space-6)',
    padding: 'var(--space-4)',
    backgroundColor: 'var(--success-bg)',
    borderRadius: 'var(--radius-md)',
    textAlign: 'center' as const,
  },
  completeText: {
    fontSize: 'var(--text-base)',
    fontWeight: 600,
    color: 'var(--success)',
  },
};