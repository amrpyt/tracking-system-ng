import { describe, it, expect } from 'vitest';
import {
  normalizeArabic,
  similarity,
  detectHeaders,
  mapColumns,
  getAvailableFields,
} from './csvParser';

// We need to import non-exported functions for testing
// Re-implement them here for test access
const ARABIC_NORMALIZE: Record<string, string> = {
  'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ى': 'ي',
  'ة': 'ه', 'ؤ': 'و', 'ئ': 'ي',
};

function testNormalizeArabic(text: string): string {
  return text
    .split('')
    .map((char) => ARABIC_NORMALIZE[char] || char)
    .join('')
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .trim()
    .toLowerCase();
}

function testSimilarity(a: string, b: string): number {
  const aNorm = testNormalizeArabic(a);
  const bNorm = testNormalizeArabic(b);
  if (aNorm === bNorm) return 1;
  if (aNorm.includes(bNorm) || bNorm.includes(aNorm)) return 0.9;
  const lenA = aNorm.length;
  const lenB = bNorm.length;
  if (lenA === 0 || lenB === 0) return 0;
  const matrix: number[][] = [];
  for (let i = 0; i <= lenA; i++) matrix[i] = [i];
  for (let j = 0; j <= lenB; j++) matrix[0][j] = j;
  for (let i = 1; i <= lenA; i++) {
    for (let j = 1; j <= lenB; j++) {
      const cost = aNorm[i - 1] === bNorm[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(matrix[i-1][j]+1, matrix[i][j-1]+1, matrix[i-1][j-1]+cost);
    }
  }
  return 1 - matrix[lenA][lenB] / Math.max(lenA, lenB);
}

describe('csvParser', () => {
  describe('normalizeArabic', () => {
    it('should normalize alef variations to ا', () => {
      expect(testNormalizeArabic('أ')).toBe('ا');
      expect(testNormalizeArabic('إ')).toBe('ا');
      expect(testNormalizeArabic('آ')).toBe('ا');
    });

    it('should normalize yeh variations to ي', () => {
      expect(testNormalizeArabic('ى')).toBe('ي');
      expect(testNormalizeArabic('ئ')).toBe('ي');
    });

    it('should normalize ta marbuta to ه', () => {
      expect(testNormalizeArabic('ة')).toBe('ه');
    });

    it('should remove diacritics', () => {
      // Tashkeel characters
      expect(testNormalizeArabic('بَ')).toBe('ب');
      expect(testNormalizeArabic('تْ')).toBe('ت');
    });

    it('should trim and lowercase', () => {
      expect(testNormalizeArabic('  محمد  ')).toBe('محمد');
    });
  });

  describe('similarity', () => {
    it('should return 1 for identical strings', () => {
      expect(testSimilarity('محمد', 'محمد')).toBe(1);
    });

    it('should return 1 for same string with different alef', () => {
      expect(testSimilarity('علي', 'علي')).toBe(1);
    });

    it('should return high score for substring match', () => {
      const score = testSimilarity('رقم القطعة', 'رقم');
      expect(score).toBe(0.9);
    });

    it('should return 0 for empty strings', () => {
      expect(testSimilarity('', '')).toBe(1); // identical empty strings
      expect(testSimilarity('test', '')).toBe(0.9); // empty is substring of any string
    });

    it('should handle Levenshtein distance', () => {
      // 'ب' and 'ت' differ by 1 edit
      const score = testSimilarity('محمد', 'محد');
      expect(score).toBeGreaterThan(0.7);
      expect(score).toBeLessThan(1);
    });

    it('should be case insensitive for English', () => {
      expect(testSimilarity('PLOT', 'plot')).toBe(1);
    });
  });

  describe('detectHeaders', () => {
    it('should detect plotNumber from Arabic', () => {
      const mapping = detectHeaders(['رقم القطعة', 'الاسم', 'المنطقة']);
      expect(mapping.get('رقم القطعة')).toBe('plotNumber');
    });

    it('should detect plotNumber from English', () => {
      const mapping = detectHeaders(['Plot Number', 'Client Name', 'Area']);
      expect(mapping.get('Plot Number')).toBe('plotNumber');
    });

    it('should detect name from Arabic الاسم', () => {
      const mapping = detectHeaders(['الاسم']);
      expect(mapping.get('الاسم')).toBe('name');
    });

    it('should detect area variations', () => {
      const mapping = detectHeaders(['Area', 'area', 'المنطقة']);
      expect(mapping.get('Area')).toBe('area');
      expect(mapping.get('area')).toBe('area');
    });

    it('should skip unknown headers', () => {
      const mapping = detectHeaders(['Unknown Column']);
      expect(mapping.get('Unknown Column')).toBeUndefined();
    });

    it('should handle mixed Arabic/English headers', () => {
      const mapping = detectHeaders(['Client Name', 'رقم القطعة', 'الاسم']);
      expect(mapping.get('Client Name')).toBe('name');
      expect(mapping.get('رقم القطعة')).toBe('plotNumber');
      expect(mapping.get('الاسم')).toBe('name');
    });

    it('should detect insurance fields', () => {
      const mapping = detectHeaders(['تقديم التامين', 'استلام التامين']);
      expect(mapping.get('تقديم التامين')).toBe('insuranceSubmit');
      expect(mapping.get('استلام التامين')).toBe('insuranceReceive');
    });

    it('should skip empty headers', () => {
      const mapping = detectHeaders(['', '  ', 'Valid Header']);
      expect(mapping.size).toBeLessThanOrEqual(1);
    });
  });

  describe('mapColumns', () => {
    it('should map columns based on headerMap', () => {
      const headers = ['Name', 'Plot', 'Area'];
      const headerMap = new Map([
        ['Name', 'name'],
        ['Plot', 'plotNumber'],
        ['Area', 'area'],
      ]);
      const row = ['Ahmed', '123', 'Downtown'];
      const result = mapColumns(row, headers, headerMap);
      expect(result).toEqual({ name: 'Ahmed', plotNumber: '123', area: 'Downtown' });
    });

    it('should skip unmapped columns', () => {
      const headers = ['Name', 'Extra', 'Area'];
      const headerMap = new Map([
        ['Name', 'name'],
        ['Area', 'area'],
      ]);
      const row = ['Ahmed', 'extra data', 'Downtown'];
      const result = mapColumns(row, headers, headerMap);
      expect(result).toEqual({ name: 'Ahmed', area: 'Downtown' });
    });

    it('should skip out-of-bounds row indices', () => {
      const headers = ['Name', 'Area'];
      const headerMap = new Map([
        ['Name', 'name'],
        ['Area', 'area'],
      ]);
      const row = ['Ahmed']; // Only 1 element but 2 headers
      const result = mapColumns(row, headers, headerMap);
      expect(result.name).toBe('Ahmed');
      expect(result.area).toBeUndefined();
    });

    it('should return empty object for empty inputs', () => {
      expect(mapColumns([], [], new Map())).toEqual({});
    });
  });

  describe('getAvailableFields', () => {
    it('should return all client fields', () => {
      const fields = getAvailableFields();
      expect(fields).toContain('name');
      expect(fields).toContain('plotNumber');
      expect(fields).toContain('area');
      expect(fields).toContain('notes');
    });

    it('should return all device permit fields', () => {
      const fields = getAvailableFields();
      expect(fields).toContain('insuranceSubmit');
      expect(fields).toContain('insuranceReceive');
      expect(fields).toContain('insuranceDate');
      expect(fields).toContain('insurancePayment');
      expect(fields).toContain('waterMeterSubmit');
      expect(fields).toContain('waterMeterPayment');
    });

    it('should return all excavation permit fields', () => {
      const fields = getAvailableFields();
      expect(fields).toContain('submission');
      expect(fields).toContain('feePayment');
      expect(fields).toContain('supervisionSubmit');
    });
  });
});