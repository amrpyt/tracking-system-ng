// CheckpointBadge - displays permit checkpoint status with color coding
// Values: "تم" (done/green), "ت" (partial/amber), date string (blue), empty (gray)
// Per UI-SPEC checkpoint colors

interface CheckpointBadgeProps {
  value: string;
  label?: string;
}

function isDateString(value: string): boolean {
  // Check if value looks like a date (contains / or -)
  return value.includes('/') || value.includes('-');
}

function getBadgeStyle(value: string): React.CSSProperties {
  if (value === 'تم') {
    return {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2px 8px',
      borderRadius: '6px',
      fontSize: '13px',
      fontWeight: 600,
      fontFamily: 'inherit',
      backgroundColor: '#DCFCE7', // green-100
      color: '#16A34A', // green-600
    };
  }
  if (value === 'ت') {
    return {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2px 8px',
      borderRadius: '6px',
      fontSize: '13px',
      fontWeight: 600,
      fontFamily: 'inherit',
      backgroundColor: '#FEF3C7', // amber-100
      color: '#D97706', // amber-600
    };
  }
  if (isDateString(value)) {
    return {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2px 8px',
      borderRadius: '6px',
      fontSize: '13px',
      fontWeight: 600,
      fontFamily: 'inherit',
      backgroundColor: '#DBEAFE', // blue-100
      color: '#2563EB', // blue-600
    };
  }
  // Empty or blank
  return {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2px 8px',
    borderRadius: '6px',
    fontSize: '13px',
    fontWeight: 600,
    fontFamily: 'inherit',
    backgroundColor: '#F1F5F9', // slate-100
    color: '#94A3B8', // slate-400
  };
}

export function CheckpointBadge({ value, label }: CheckpointBadgeProps) {
  const displayValue = value && value.trim() ? value.trim() : '—';
  const style = getBadgeStyle(value);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
      {label && (
        <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 400 }}>
          {label}
        </span>
      )}
      <span
        style={{
          ...style,
          fontVariantNumeric: 'tabular-nums',
          direction: 'ltr',
        }}
      >
        {displayValue}
      </span>
    </div>
  );
}

export default CheckpointBadge;
