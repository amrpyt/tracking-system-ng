// ActivityLog - displays audit trail of permit changes

import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { PermitLogRecord } from '../../lib/types';

interface ActivityLogProps {
  permitId: string;
}

export function ActivityLog({ permitId }: ActivityLogProps) {
  const [logs, setLogs] = useState<PermitLogRecord[]>([]);

  useEffect(() => {
    const fetchLogs = async () => {
      const { data, error } = await supabase
        .from('permit_logs')
        .select('*')
        .eq('permit_id', permitId)
        .order('created_at', { ascending: false });

      if (!error && data) {
        setLogs(data as PermitLogRecord[]);
      }
    };

    fetchLogs();
  }, [permitId]);

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <Clock size={16} style={{ color: 'var(--text)' }} />
        <span style={styles.title}>سجل النشاط</span>
      </div>

      {logs.length === 0 ? (
        <p style={styles.emptyState}>لا يوجد سجل نشاط</p>
      ) : (
        <div style={styles.logList}>
          {logs.map((log) => (
            <div key={log.id} className="card" style={styles.logEntry}>
              <div style={styles.entryMain}>
                <span style={styles.userName}>{log.user_name}</span>
                <span style={styles.fieldLabel}>{log.field_label}</span>
                <span style={styles.changeValue}>
                  {log.old_value || '—'} → {log.new_value || '—'}
                </span>
              </div>
              <span style={styles.timestamp}>
                {log.created_at
                  ? new Date(log.created_at).toLocaleString('ar-EG', {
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
    gap: 'var(--space-3)',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-2)',
  },
  title: {
    fontSize: 'var(--text-sm)',
    fontWeight: 600,
    color: 'var(--text-h)',
  },
  emptyState: {
    fontSize: 'var(--text-sm)',
    color: 'var(--text)',
    textAlign: 'center',
    padding: 'var(--space-5) 0',
  },
  logList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-3)',
  },
  logEntry: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-2)',
    padding: 'var(--space-3)',
    backgroundColor: 'var(--bg)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
  },
  entryMain: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-2)',
    flexWrap: 'wrap' as const,
  },
  userName: {
    fontSize: 'var(--text-sm)',
    fontWeight: 600,
    color: 'var(--text-h)',
  },
  fieldLabel: {
    fontSize: 'var(--text-sm)',
    fontWeight: 500,
    color: 'var(--text)',
  },
  changeValue: {
    fontSize: 'var(--text-sm)',
    fontWeight: 500,
    color: 'var(--info)',
    fontVariantNumeric: 'tabular-nums',
  },
  timestamp: {
    fontSize: 'var(--text-xs)',
    color: 'var(--text)',
    fontVariantNumeric: 'tabular-nums',
    direction: 'ltr',
    textAlign: 'right' as const,
  },
};

export default ActivityLog;
