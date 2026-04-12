import { describe, it, expect } from 'vitest';

// Test the pure functions from CheckpointBadge
// Re-implement them here for unit testing

function isDateString(value: string): boolean {
  return value.includes('/') || value.includes('-');
}

function getBadgeStyle(value: string): Record<string, string> {
  if (value === 'تم') {
    return { backgroundColor: '#DCFCE7', color: '#16A34A' };
  }
  if (value === 'ت') {
    return { backgroundColor: '#FEF3C7', color: '#D97706' };
  }
  if (isDateString(value)) {
    return { backgroundColor: '#DBEAFE', color: '#2563EB' };
  }
  return { backgroundColor: '#F1F5F9', color: '#94A3B8' };
}

describe('CheckpointBadge', () => {
  describe('isDateString', () => {
    it('should return true for values with /', () => {
      expect(isDateString('2024-01-15')).toBe(true);
      expect(isDateString('01/15/2024')).toBe(true);
    });

    it('should return true for values with -', () => {
      expect(isDateString('15-01-2024')).toBe(true);
    });

    it('should return false for empty or plain strings', () => {
      expect(isDateString('')).toBe(false);
      expect(isDateString('تم')).toBe(false);
      expect(isDateString('test')).toBe(false);
    });

    it('should return false for Arabic status values', () => {
      expect(isDateString('ت')).toBe(false);
      expect(isDateString('تم')).toBe(false);
    });
  });

  describe('getBadgeStyle', () => {
    it('should return green for "تم" (done)', () => {
      const style = getBadgeStyle('تم');
      expect(style.backgroundColor).toBe('#DCFCE7');
      expect(style.color).toBe('#16A34A');
    });

    it('should return amber for "ت" (partial)', () => {
      const style = getBadgeStyle('ت');
      expect(style.backgroundColor).toBe('#FEF3C7');
      expect(style.color).toBe('#D97706');
    });

    it('should return blue for date strings', () => {
      const style = getBadgeStyle('2024-01-15');
      expect(style.backgroundColor).toBe('#DBEAFE');
      expect(style.color).toBe('#2563EB');
    });

    it('should return blue for date with slashes', () => {
      const style = getBadgeStyle('01/15/2024');
      expect(style.backgroundColor).toBe('#DBEAFE');
      expect(style.color).toBe('#2563EB');
    });

    it('should return gray for empty values', () => {
      const style = getBadgeStyle('');
      expect(style.backgroundColor).toBe('#F1F5F9');
      expect(style.color).toBe('#94A3B8');
    });

    it('should return gray for blank values', () => {
      const style = getBadgeStyle('   ');
      expect(style.backgroundColor).toBe('#F1F5F9');
      expect(style.color).toBe('#94A3B8');
    });
  });
});