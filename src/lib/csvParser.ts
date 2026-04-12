import Papa from 'papaparse';

// Fuzzy matching threshold for Arabic header detection
const MATCH_THRESHOLD = 0.75;

// Known header mappings from existing CSV files
// Maps Arabic/English column names to schema field names
const KNOWN_MAPPINGS: Record<string, string> = {
  // Plot number variations
  'رقم القطعة': 'plotNumber',
  'Plot Number': 'plotNumber',
  'plot number': 'plotNumber',
  'رقم الارض': 'plotNumber',
  'رقم اللوحة': 'plotNumber',

  // Client name variations
  'الاسم': 'name',
  'Client Name': 'name',
  'client name': 'name',
  'اسم العميل': 'name',
  'الاسم الكامل': 'name',

  // Area variations
  'المنطقة': 'area',
  'Area': 'area',
  'area': 'area',
  'المنطقه': 'area',

  // Notes
  'ملاحظات': 'notes',
  'Notes': 'notes',
  'notes': 'notes',

  // DevicePermit fields
  // Insurance (التامينات)
  'تقديم التامين': 'insuranceSubmit',
  'insurance submit': 'insuranceSubmit',
  'تقديم': 'insuranceSubmit',
  'استلام التامين': 'insuranceReceive',
  'insurance receive': 'insuranceReceive',
  'استلام': 'insuranceReceive',
  'تاريخ التقديم': 'insuranceDate',
  'insurance date': 'insuranceDate',
  'سداد الرسوم': 'insurancePayment',
  'insurance payment': 'insurancePayment',

  // Water meter (عداد المياة)
  'تقديم عداد المياة': 'waterMeterSubmit',
  'water meter submit': 'waterMeterSubmit',
  'عداد المياة': 'waterMeterSubmit',
  'سداد عداد المياة': 'waterMeterPayment',
  'water meter payment': 'waterMeterPayment',

  // Supervision certificate (شهادة الاشراف)
  'تقديم شهادة الاشراف': 'supervisionSubmit',
  'supervision submit': 'supervisionSubmit',
  'استلام شهادة الاشراف': 'supervisionReceive',
  'supervision receive': 'supervisionReceive',
  'تصدير شهادة الاشراف': 'supervisionExport',
  'supervision export': 'supervisionExport',
  'ايصال 335': 'supervisionExport',

  // Mining permit (تصريح التعدين)
  'تقديم تصريح التعدين': 'miningSubmit',
  'mining submit': 'miningSubmit',
  'دفع واستلام التعدين': 'miningPayment',
  'mining payment': 'miningPayment',

  // Financials
  'اجمالي المصروف': 'totalExpense',
  'total expense': 'totalExpense',
  'واصل للمكتب': 'paidToOffice',
  'paid to office': 'paidToOffice',
  'المطلوب': 'amountDue',
  'amount due': 'amountDue',

  // ExcavationPermit fields
  'التقديم': 'submission',
  'submission': 'submission',
  'دفع الرسوم': 'feePayment',
  'fee payment': 'feePayment',
  'تقديم تصريح الحفر': 'supervisionSubmit',
};

// Arabic normalization map for fuzzy matching
const ARABIC_NORMALIZE: Record<string, string> = {
  // Alef variations
  'أ': 'ا',
  'إ': 'ا',
  'آ': 'ا',
  'ى': 'ي',
  // Ta marbuta
  'ة': 'ه',
  // Waw
  'ؤ': 'و',
  'ئ': 'ي',
};

/**
 * Normalize Arabic text for comparison
 * - Remove diacritics (tashkeel)
 * - Normalize alef/yieh variants
 */
function normalizeArabic(text: string): string {
  return text
    .split('')
    .map((char) => ARABIC_NORMALIZE[char] || char)
    .join('')
    .replace(/[\u064B-\u065F\u0670]/g, '') // Remove diacritics
    .trim()
    .toLowerCase();
}

/**
 * Calculate similarity between two strings (0 to 1)
 */
function similarity(a: string, b: string): number {
  const aNorm = normalizeArabic(a);
  const bNorm = normalizeArabic(b);

  if (aNorm === bNorm) return 1;
  if (aNorm.includes(bNorm) || bNorm.includes(aNorm)) {
    return 0.9;
  }

  // Levenshtein-based similarity
  const lenA = aNorm.length;
  const lenB = bNorm.length;
  if (lenA === 0 || lenB === 0) return 0;

  const matrix: number[][] = [];
  for (let i = 0; i <= lenA; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= lenB; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= lenA; i++) {
    for (let j = 1; j <= lenB; j++) {
      const cost = aNorm[i - 1] === bNorm[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }

  const distance = matrix[lenA][lenB];
  const maxLen = Math.max(lenA, lenB);
  return 1 - distance / maxLen;
}

/**
 * Parse a CSV file and return headers and rows
 */
export async function parseCSV(file: File): Promise<{
  headers: string[];
  rows: string[][];
}> {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      complete: (results) => {
        const data = results.data as string[][];
        if (data.length < 2) {
          reject(new Error('CSV file must have at least a header row and one data row'));
          return;
        }
        const headers = data[0];
        const rows = data.slice(1).filter((row) => row.some((cell) => cell.trim() !== ''));
        resolve({ headers, rows });
      },
      error: (error) => {
        reject(new Error(`Failed to parse CSV: ${error.message}`));
      },
    });
  });
}

/**
 * Auto-detect header mappings using fuzzy Arabic matching
 */
export function detectHeaders(headers: string[]): Map<string, string> {
  const mapping = new Map<string, string>();

  for (const header of headers) {
    const trimmed = header.trim();
    if (!trimmed) continue;

    // Check known mappings first (exact match after normalization)
    const normalized = normalizeArabic(trimmed);
    if (KNOWN_MAPPINGS[normalized]) {
      mapping.set(header, KNOWN_MAPPINGS[normalized]);
      continue;
    }

    // Check exact match in known mappings keys
    for (const [key, value] of Object.entries(KNOWN_MAPPINGS)) {
      if (normalizeArabic(key) === normalized) {
        mapping.set(header, value);
        break;
      }
    }

    // Fuzzy match: find best matching known key
    let bestMatch = '';
    let bestScore = 0;

    for (const [key, value] of Object.entries(KNOWN_MAPPINGS)) {
      const score = similarity(trimmed, key);
      if (score > bestScore && score >= MATCH_THRESHOLD) {
        bestScore = score;
        bestMatch = value;
      }
    }

    if (bestScore >= MATCH_THRESHOLD) {
      mapping.set(header, bestMatch);
    }
  }

  return mapping;
}

/**
 * Get all available schema field names for mapping dropdown
 */
export function getAvailableFields(): string[] {
  return [
    // Client fields (can be mapped from CSV)
    'name',
    'plotNumber',
    'area',
    'notes',
    // DevicePermit fields
    'insuranceSubmit',
    'insuranceReceive',
    'insuranceDate',
    'insurancePayment',
    'waterMeterSubmit',
    'waterMeterPayment',
    'supervisionSubmit',
    'supervisionReceive',
    'supervisionExport',
    'miningSubmit',
    'miningPayment',
    'totalExpense',
    'paidToOffice',
    'amountDue',
    // ExcavationPermit fields
    'submission',
    'feePayment',
  ];
}

/**
 * Apply header map to convert CSV row to schema fields
 */
export function mapColumns(
  row: string[],
  headers: string[],
  headerMap: Map<string, string>
): Record<string, string> {
  const result: Record<string, string> = {};

  for (let i = 0; i < headers.length; i++) {
    const schemaField = headerMap.get(headers[i]);
    if (schemaField && row[i] !== undefined) {
      result[schemaField] = row[i];
    }
  }

  return result;
}

/**
 * Batch import progress info
 */
export interface BatchProgress {
  processed: number;
  total: number;
  batchIndex: number;
  totalBatches: number;
  errors: string[];
}

/**
 * Process rows in batches for import
 */
export async function* batchImport(
  rows: string[][],
  headers: string[],
  headerMap: Map<string, string>,
  clientDb: any,
  batchSize: number = 100
): AsyncGenerator<BatchProgress> {
  const total = rows.length;
  const totalBatches = Math.ceil(total / batchSize);
  const errors: string[] = [];
  let processed = 0;

  for (let batchIndex = 0; batchIndex < totalBatches; batchIndex++) {
    const start = batchIndex * batchSize;
    const end = Math.min(start + batchSize, total);
    const batchRows = rows.slice(start, end);

    try {
      for (const row of batchRows) {
        const data = mapColumns(row, headers, headerMap);

        // Check if this row has a plotNumber (required for client lookup)
        const plotNumber = data.plotNumber;
        const clientName = data.name;

        if (!plotNumber && !clientName) {
          errors.push(`Row ${processed + 1}: Missing plotNumber and clientName`);
          processed++;
          continue;
        }

        // Find existing client by plotNumber, or create new one
        // Query existing clients (simplified - in production you'd use db.query)
        let clientId: string;

        // Create new client with generated ID
        const newClientId = crypto.randomUUID();
        clientDb.transact(
          clientDb.tx.clients[newClientId].create({
            name: data.name || 'Unknown',
            plotNumber: data.plotNumber || '',
            area: data.area || '',
            notes: data.notes || '',
          })
        );
        clientId = newClientId;

        // Create device permit if any device permit fields are present
        const hasDevicePermitData = [
          'insuranceSubmit', 'insuranceReceive', 'insuranceDate', 'insurancePayment',
          'waterMeterSubmit', 'waterMeterPayment', 'supervisionSubmit',
          'supervisionReceive', 'supervisionExport', 'miningSubmit',
          'miningPayment', 'totalExpense', 'paidToOffice', 'amountDue',
        ].some((field) => data[field]);

        if (hasDevicePermitData) {
          const permitId = crypto.randomUUID();
          clientDb.transact(
            clientDb.tx.devicePermits[permitId].create({
              clientId,
              ...data,
            })
          );
        }

        // Create excavation permit if any excavation permit fields are present
        const hasExcavationPermitData = [
          'submission', 'feePayment', 'supervisionSubmit',
        ].some((field) => data[field]);

        if (hasExcavationPermitData) {
          const permitId = crypto.randomUUID();
          clientDb.transact(
            clientDb.tx.excavationPermits[permitId].create({
              clientId,
              submission: data.submission || '',
              feePayment: data.feePayment || '',
              supervisionSubmit: data.supervisionSubmit || '',
            })
          );
        }

        processed++;
      }

      // Yield progress after each batch
      yield {
        processed,
        total,
        batchIndex,
        totalBatches,
        errors: [...errors],
      };
    } catch (error) {
      errors.push(`Batch ${batchIndex + 1}: ${error instanceof Error ? error.message : 'Unknown error'}`);
      yield {
        processed,
        total,
        batchIndex,
        totalBatches,
        errors: [...errors],
      };
    }
  }
}