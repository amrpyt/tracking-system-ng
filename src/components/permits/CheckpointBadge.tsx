// CheckpointBadge - displays permit checkpoint status with color coding
// Values: "تم" (done/green), "ت" (partial/amber), date string (blue), empty (gray)

interface CheckpointBadgeProps {
  value: string;
  label?: string;
}

function isDateString(value: string): boolean {
  return value.includes('/') || value.includes('-');
}

function getBadgeClass(value: string): string {
  if (value === 'تم') return 'badge badge-success';
  if (value === 'ت') return 'badge badge-warning';
  if (isDateString(value)) return 'badge badge-info';
  return 'badge badge-neutral';
}

export function CheckpointBadge({ value, label }: CheckpointBadgeProps) {
  const displayValue = value && value.trim() ? value.trim() : '—';
  const badgeClass = getBadgeClass(value);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
      {label && (
        <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text)' }}>{label}</span>
      )}
      <span className={badgeClass} style={{ fontVariantNumeric: 'tabular-nums', direction: 'ltr' }}>
        {displayValue}
      </span>
    </div>
  );
}

export default CheckpointBadge;
