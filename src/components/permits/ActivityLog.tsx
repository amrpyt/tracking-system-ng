// ActivityLog - displays audit trail of permit changes
// Shows entries in reverse chronological order (most recent first)

import { clientDb } from '../../lib/clientDb';
import { FIELD_LABELS } from '../../lib/fieldLabels';

interface ActivityLogProps {
  permitId: string;
}

export function ActivityLog({ permitId }: ActivityLogProps) {
  const { data } = clientDb.useQuery({
    permitLogs: {
      $: {
        where: { permitId },
        order: { timestamp: 'desc' },
      },
    },
  });

  const logs = data?.permitLogs || [];

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <span style={styles.title}>سجل النشاط</span>
      </div>

      {logs.length === 0 ? (
        <p style={styles.emptyState}>لا يوجد سجل نشاط</p>
      ) : (
        <div style={styles.logList}>
          {logs.map((log: any) => (
            <div key={log.id} style={styles.logEntry}>
              <div style={styles.entryMain}>
                <span style={styles.userName}>{log.userName}</span>
                <span style={styles.fieldLabel}>{log.fieldLabel}</span>
                <span style={styles.changeValue}>
                  {log.oldValue || '—'} → {log.newValue || '—'}
                </span>
              </div>
              <span style={styles.timestamp}>
                {log.timestamp
                  ? new Date(log.timestamp).toLocaleString('ar-EG', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                  : '—'}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
  },
  title: {
    fontSize: '14px',
    fontWeight: 600,
    color: '#08060d',
  },
  emptyState: {
    fontSize: '14px',
    color: '#94A3B8',
    textAlign: 'center',
    padding: '20px 0',
  },
  logList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  logEntry: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    padding: '12px',
    backgroundColor: '#F8FAFC',
    borderRadius: '8px',
  },
  entryMain: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    flexWrap: 'wrap',
  },
  userName: {
    fontSize: '14px',
    fontWeight: 600,
    color: '#08060d',
  },
  fieldLabel: {
    fontSize: '14px',
    fontWeight: 500,
    color: '#6B7280',
  },
  changeValue: {
    fontSize: '14px',
    fontWeight: 500,
    color: '#2563EB',
    fontVariantNumeric: 'tabular-nums',
  },
  timestamp: {
    fontSize: '12px',
    color: '#94A3B8',
    fontVariantNumeric: 'tabular-nums',
    direction: 'ltr',
    textAlign: 'right',
  },
};

export default ActivityLog;