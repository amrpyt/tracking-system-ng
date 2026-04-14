import Papa from 'papaparse';
import { supabase } from './supabase';

// Fuzzy matching threshold for Arabic header detection
const MATCH_THRESHOLD = 0.75;

// Known header mappings from existing CSV files
// Maps Arabic/English column names to schema field names (snake_case for Supabase)
const KNOWN_MAPPINGS: Record<string, string> = {
  // Plot number variations
  'رقم القطعة': 'plot_number',
  'Plot Number': 'plot_number',
  'plot number': 'plot_number',
  'رقم الارض': 'plot_number',
  'رقم اللوحة': 'plot_number',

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
  'تقديم التامين': 'insurance_submit',
  'insurance submit': 'insurance_submit',
  'تقديم': 'insurance_submit',
  'استلام التامين': 'insurance_receive',
  'insurance receive': 'insurance_receive',
  'استلام': 'insurance_receive',
  'تاريخ التقديم': 'insurance_date',
  'insurance date': 'insurance_date',
  'سداد الرسوم': 'insurance_payment',
  'insurance payment': 'insurance_payment',

  // Water meter (عداد المياة)
  'تقديم عداد المياة': 'water_meter_submit',
  'water meter submit': 'water_meter_submit',
  'عداد المياة': 'water_meter_submit',
  'سداد عداد المياة': 'water_meter_payment',
  'water meter payment': 'water_meter_payment',

  // Supervision certificate (شهادة الاشراف)
  'تقديم شهادة الاشراف': 'supervision_submit',
  'supervision submit': 'supervision_submit',
  'استلام شهادة الاشراف': 'supervision_receive',
  'supervision receive': 'supervision_receive',
  'تصدير شهادة الاشراف': 'supervision_export',
  'supervision export': 'supervision_export',
  'ايصال 335': 'supervision_export',

  // Mining permit (تصريح التعدين)
  'تقديم تصريح التعدين': 'mining_submit',
  'mining submit': 'mining_submit',
  'دفع واستلام التعدين': 'mining_payment',
  'mining payment': 'mining_payment',

  // Financials
  'اجمالي المصروف': 'total_expense',
  'total expense': 'total_expense',
  'واصل للمكتب': 'paid_to_office',
  'paid to office': 'paid_to_office',
  'المطلوب': 'amount_due',
  'amount due': 'amount_due',

  // ExcavationPermit fields
  'التقديم': 'submission',
  'submission': 'submission',
  'دفع الرسوم': 'fee_payment',
  'fee payment': 'fee_payment',
  'تقديم تصريح الحفر': 'supervision_submit',
};

// Arabic normalization map for fuzzy matching
const ARABIC_NORMALIZE: Record<string, string> = {
  'أ': 'ا',
  'إ': 'ا',
  'آ': 'ا',
  'ى': 'ي',
  'ة': 'ه',
  'ؤ': 'و',
  'ئ': 'ي',
};

function normalizeArabic(text: string): string {
  return text
    .split('')
    .map((char) => ARABIC_NORMALIZE[char] || char)
    .join('')
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .trim()
    .toLowerCase();
}

function similarity(a: string, b: string): number {
  const aNorm = normalizeArabic(a);
  const bNorm = normalizeArabic(b);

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
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }

  return 1 - matrix[lenA][lenB] / Math.max(lenA, lenB);
}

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

export function detectHeaders(headers: string[]): Map<string, string> {
  const mapping = new Map<string, string>();

  for (const header of headers) {
    const trimmed = header.trim();
    if (!trimmed) continue;

    const normalized = normalizeArabic(trimmed);
    if (KNOWN_MAPPINGS[normalized]) {
      mapping.set(header, KNOWN_MAPPINGS[normalized]);
      continue;
    }

    for (const [key, value] of Object.entries(KNOWN_MAPPINGS)) {
      if (normalizeArabic(key) === normalized) {
        mapping.set(header, value);
        break;
      }
    }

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

export function getAvailableFields(): string[] {
  return [
    // Client fields
    'name',
    'plot_number',
    'area',
    'notes',
    // DevicePermit fields
    'insurance_submit',
    'insurance_receive',
    'insurance_date',
    'insurance_payment',
    'water_meter_submit',
    'water_meter_payment',
    'supervision_submit',
    'supervision_receive',
    'supervision_export',
    'mining_submit',
    'mining_payment',
    'total_expense',
    'paid_to_office',
    'amount_due',
    // ExcavationPermit fields
    'submission',
    'fee_payment',
  ];
}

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

export interface BatchProgress {
  processed: number;
  total: number;
  batchIndex: number;
  totalBatches: number;
  errors: string[];
}

export async function* batchImport(
  rows: string[][],
  headers: string[],
  headerMap: Map<string, string>,
  batchSize: number = 100
): AsyncGenerator<BatchProgress> {
  const total = rows.length;
  const totalBatches = Math.ceil(total / batchSize);
  const errors: string[] = [];

  // Pre-load existing clients to avoid duplicates
  const { data: existingClients } = await supabase.from('clients').select('id, plot_number');
  const clientByPlotNumber = new Map<string, string>();
  for (const client of existingClients ?? []) {
    if (client.plot_number) {
      clientByPlotNumber.set(client.plot_number, client.id);
    }
  }

  let processed = 0;

  for (let batchIndex = 0; batchIndex < totalBatches; batchIndex++) {
    const start = batchIndex * batchSize;
    const end = Math.min(start + batchSize, total);
    const batchRows = rows.slice(start, end);

    const clientInserts: Record<string, string | number | null>[] = [];
    const devicePermitInserts: Record<string, string | number | null>[] = [];
    const excPermitInserts: Record<string, string | number | null>[] = [];

    for (let rowIdx = 0; rowIdx < batchRows.length; rowIdx++) {
      const row = batchRows[rowIdx];
      const rowNumber = start + rowIdx + 1;
      const data = mapColumns(row, headers, headerMap);

      const plotNumber = (data.plot_number || '').trim();
      const clientName = (data.name || '').trim();

      if (!plotNumber && !clientName) {
        errors.push(`Row ${rowNumber}: Missing plot_number and name`);
        processed++;
        continue;
      }

      let clientId = plotNumber ? clientByPlotNumber.get(plotNumber) : undefined;

      if (!clientId) {
        clientId = crypto.randomUUID();
        clientInserts.push({
          id: clientId,
          name: clientName || 'Unknown',
          plot_number: plotNumber,
          area: (data.area || '').trim(),
          notes: (data.notes || '').trim(),
        });
        if (plotNumber) {
          clientByPlotNumber.set(plotNumber, clientId);
        }
      }

      // Device permit fields (snake_case)
      const deviceFields = [
        'insurance_submit', 'insurance_receive', 'insurance_date', 'insurance_payment',
        'water_meter_submit', 'water_meter_payment',
        'supervision_submit', 'supervision_receive', 'supervision_export',
        'mining_submit', 'mining_payment',
        'total_expense', 'paid_to_office', 'amount_due',
      ];
      const deviceData: Record<string, string> = {};
      const hasDeviceData = deviceFields.some((f) => {
        if (data[f]?.trim()) {
          deviceData[f] = data[f].trim();
          return true;
        }
        return false;
      });

      if (hasDeviceData) {
        devicePermitInserts.push({
          id: crypto.randomUUID(),
          client_id: clientId,
          ...deviceData,
        });
      }

      // Excavation permit fields
      const excFields = ['submission', 'fee_payment', 'supervision_submit'];
      const excData: Record<string, string> = {};
      const hasExcData = excFields.some((f) => {
        if (data[f]?.trim()) {
          excData[f] = data[f].trim();
          return true;
        }
        return false;
      });

      if (hasExcData) {
        excPermitInserts.push({
          id: crypto.randomUUID(),
          client_id: clientId,
          ...excData,
        });
      }

      processed++;
    }

    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const ops: Promise<any>[] = [];

      if (clientInserts.length > 0) {
        ops.push(Promise.resolve(supabase.from('clients').upsert(clientInserts, { onConflict: 'plot_number' })));
      }
      if (devicePermitInserts.length > 0) {
        ops.push(Promise.resolve(supabase.from('device_permits').insert(devicePermitInserts)));
      }
      if (excPermitInserts.length > 0) {
        ops.push(Promise.resolve(supabase.from('excavation_permits').insert(excPermitInserts)));
      }

      await Promise.all(ops);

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
