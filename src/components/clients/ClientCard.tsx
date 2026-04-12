import { ChevronLeft } from 'lucide-react';

interface ClientCardProps {
  client: {
    id: string;
    name: string;
    plotNumber: string;
    area: string;
    notes?: string;
  };
  onClick?: () => void;
}

export function ClientCard({ client, onClick }: ClientCardProps) {
  return (
    <div style={styles.card} onClick={onClick} role="button" tabIndex={0}>
      <div style={styles.content}>
        <h3 style={styles.name}>{client.name}</h3>
        <div style={styles.details}>
          <span style={styles.detailItem}>
            <span style={styles.detailLabel}>رقم القطعة:</span>
            <span style={styles.detailValue}>{client.plotNumber}</span>
          </span>
          <span style={styles.detailItem}>
            <span style={styles.detailLabel}>المنطقة:</span>
            <span style={styles.detailValue}>{client.area}</span>
          </span>
        </div>
        {client.notes && (
          <p style={styles.notes}>{client.notes}</p>
        )}
      </div>
      <ChevronLeft size={20} color="#94A3B8" style={styles.chevron} />
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  card: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: '12px',
    padding: '16px',
    cursor: 'pointer',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
    transition: 'box-shadow 0.15s, transform 0.15s',
    border: '1px solid #E5E4E7',
  },
  content: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    flex: 1,
  },
  name: {
    fontSize: '16px',
    fontWeight: 600,
    color: '#08060d',
    margin: 0,
    textAlign: 'right' as const,
  },
  details: {
    display: 'flex',
    gap: '16px',
    flexWrap: 'wrap' as const,
  },
  detailItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  },
  detailLabel: {
    fontSize: '12px',
    color: '#6b6375',
  },
  detailValue: {
    fontSize: '12px',
    color: '#2563EB',
    fontWeight: 500,
    fontFeatureSettings: 'tabular-nums',
  },
  notes: {
    fontSize: '12px',
    color: '#6b6375',
    margin: 0,
    textAlign: 'right' as const,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap' as const,
  },
  chevron: {
    flexShrink: 0,
  },
};

export default ClientCard;
