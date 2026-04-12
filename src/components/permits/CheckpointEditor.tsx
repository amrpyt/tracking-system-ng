// CheckpointEditor - inline checkpoint editing with popover
// Wraps CheckpointBadge with click-to-edit behavior in editMode

import { useState, useEffect, useRef } from 'react';
import { CheckpointBadge } from './CheckpointBadge';

interface CheckpointEditorProps {
  value: string;
  label: string;
  editMode: boolean;
  onChange: (value: string) => void;
}

export function CheckpointEditor({ value, label, editMode, onChange }: CheckpointEditorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [dateInput, setDateInput] = useState('');
  const popoverRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);

  // Close popover on outside click
  useEffect(() => {
    if (!isOpen) return;

    function handleClickOutside(event: MouseEvent) {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(event.target as Node) &&
        triggerRef.current &&
        !triggerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen]);

  const handleSelect = (selectedValue: string) => {
    onChange(selectedValue);
    setIsOpen(false);
    setDateInput('');
  };

  const handleDateConfirm = () => {
    if (dateInput) {
      onChange(dateInput);
      setIsOpen(false);
      setDateInput('');
    }
  };

  if (!editMode) {
    return <CheckpointBadge value={value} label={label} />;
  }

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <div
        ref={triggerRef}
        onClick={() => setIsOpen(!isOpen)}
        style={{
          cursor: 'pointer',
          outline: isOpen ? '2px solid #2563EB40' : '2px solid transparent',
          borderRadius: '8px',
          transition: 'outline 0.15s ease',
        }}
      >
        <CheckpointBadge value={value} label={label} />
      </div>

      {isOpen && (
        <div
          ref={popoverRef}
          style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 50,
            background: '#FFFFFF',
            border: '1px solid #E5E4E7',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
            padding: '6px',
            minWidth: '160px',
            display: 'flex',
            flexDirection: 'column',
            gap: '2px',
          }}
        >
          <div
            onClick={() => handleSelect('تم')}
            style={{
              padding: '8px 12px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: 500,
              color: '#16A34A',
              background: value === 'تم' ? '#DCFCE7' : 'transparent',
            }}
            onMouseEnter={(e) => {
              if (value !== 'تم') (e.target as HTMLDivElement).style.background = '#F1F5F9';
            }}
            onMouseLeave={(e) => {
              if (value !== 'تم') (e.target as HTMLDivElement).style.background = 'transparent';
            }}
          >
            تم
          </div>
          <div
            onClick={() => handleSelect('ت')}
            style={{
              padding: '8px 12px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: 500,
              color: '#D97706',
              background: value === 'ت' ? '#FEF3C7' : 'transparent',
            }}
            onMouseEnter={(e) => {
              if (value !== 'ت') (e.target as HTMLDivElement).style.background = '#F1F5F9';
            }}
            onMouseLeave={(e) => {
              if (value !== 'ت') (e.target as HTMLDivElement).style.background = 'transparent';
            }}
          >
            ت
          </div>
          <div
            style={{
              padding: '4px 8px',
              borderRadius: '6px',
              display: 'flex',
              gap: '4px',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLDivElement).style.background = '#F1F5F9';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLDivElement).style.background = 'transparent';
            }}
          >
            <input
              type="date"
              value={dateInput}
              onChange={(e) => setDateInput(e.target.value)}
              placeholder="التاريخ"
              dir="rtl"
              style={{
                flex: 1,
                fontSize: '14px',
                padding: '6px 8px',
                border: '1px solid #E5E4E7',
                borderRadius: '6px',
                outline: 'none',
                minWidth: '100px',
              }}
            />
            {dateInput && (
              <button
                onClick={handleDateConfirm}
                style={{
                  padding: '6px 10px',
                  fontSize: '12px',
                  fontWeight: 500,
                  color: '#FFFFFF',
                  backgroundColor: '#2563EB',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                }}
              >
                OK
              </button>
            )}
          </div>
          <div
            onClick={() => handleSelect('')}
            style={{
              padding: '8px 12px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: 500,
              color: '#94A3B8',
              background: value === '' ? '#F1F5F9' : 'transparent',
            }}
            onMouseEnter={(e) => {
              if (value !== '') (e.target as HTMLDivElement).style.background = '#F1F5F9';
            }}
            onMouseLeave={(e) => {
              if (value !== '') (e.target as HTMLDivElement).style.background = 'transparent';
            }}
          >
            —
          </div>
        </div>
      )}
    </div>
  );
}

export default CheckpointEditor;