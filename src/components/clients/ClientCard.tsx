import { ChevronLeft } from 'lucide-react';

interface ClientCardProps {
  client: {
    id: string;
    name: string;
    plot_number: string;
    area: string;
    notes?: string;
  };
  onClick?: () => void;
}

export function ClientCard({ client, onClick }: ClientCardProps) {
  return (
    <div
      style={styles.card}
      className="card card-interactive"
      onClick={onClick}
      role="button"
      tabIndex={0}
    >
      <div style={styles.content}>
        <h3 style={styles.name}>{client.name}</h3>
        <div style={styles.details}>
          <span className="badge badge-info">
            <span style={styles.detailLabel}>رقم القطعة:</span>
            <span style={styles.detailValue}>{client.plot_number}</span>
          </span>
          <span className="badge badge-neutral">
            <span style={styles.detailLabel}>المنطقة:</span>
            <span style={styles.detailValue}>{client.area}</span>
          </span>
        </div>
        {client.notes && (
          <p style={styles.notes}>{client.notes}</p>
        )}
      </div>
      <ChevronLeft size={20} style={styles.chevron} />
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  card: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 'var(--space-4) var(--space-5)',
    textAlign: 'right',
    borderRight: '3px solid transparent',
  },
  content: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-3)',
    flex: 1,
  },
  name: {
    fontSize: 'var(--text-base)',
    fontWeight: 600,
    color: 'var(--text-h)',
    margin: 0,
  },
  details: {
    display: 'flex',
    gap: 'var(--space-2)',
    flexWrap: 'wrap' as const,
  },
  detailLabel: {
    fontSize: 'var(--text-xs)',
    opacity: 0.8,
  },
  detailValue: {
    fontSize: 'var(--text-xs)',
    fontWeight: 600,
    fontFeatureSettings: 'tabular-nums',
  },
  notes: {
    fontSize: 'var(--text-xs)',
    color: 'var(--text)',
    margin: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap' as const,
  },
  chevron: {
    color: 'var(--text)',
    flexShrink: 0,
  },
};

export default ClientCard;
