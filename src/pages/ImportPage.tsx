import { useState } from 'react';
import { clientDb } from '../lib/clientDb';
import { parseCSV, detectHeaders, mapColumns, getAvailableFields, batchImport } from '../lib/csvParser';
import { ColumnMapper } from '../components/import/ColumnMapper';
import { ImportProgress } from '../components/import/ImportProgress';

type Step = 'upload' | 'mapping' | 'preview' | 'importing' | 'complete';

interface ParsedData {
  headers: string[];
  rows: string[][];
}

export function ImportPage() {
  const [step, setStep] = useState<Step>('upload');
  const [parsedData, setParsedData] = useState<ParsedData | null>(null);
  const [headerMap, setHeaderMap] = useState<Map<string, string>>(new Map());
  const [importProgress, setImportProgress] = useState({ current: 0, total: 0, errors: [] as string[] });

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const { headers, rows } = await parseCSV(file);
      setParsedData({ headers, rows });

      // Auto-detect headers
      const detected = detectHeaders(headers);
      setHeaderMap(detected);

      setStep('mapping');
    } catch (error) {
      alert(`Failed to parse CSV: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const handleMappingChange = (header: string, schemaField: string | null) => {
    const newMap = new Map(headerMap);
    if (schemaField) {
      newMap.set(header, schemaField);
    } else {
      newMap.delete(header);
    }
    setHeaderMap(newMap);
  };

  const handleStartImport = async () => {
    if (!parsedData) return;

    setStep('importing');
    setImportProgress({ current: 0, total: parsedData.rows.length, errors: [] });

    // Process import
    const progressIterator = batchImport(
      parsedData.rows,
      parsedData.headers,
      headerMap,
      clientDb,
      100
    );

    for await (const progress of progressIterator) {
      setImportProgress({
        current: progress.processed,
        total: progress.total,
        errors: progress.errors,
      });
    }

    setStep('complete');
  };

  const handleReset = () => {
    setStep('upload');
    setParsedData(null);
    setHeaderMap(new Map());
    setImportProgress({ current: 0, total: 0, errors: [] });
  };

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <h1 style={styles.title}>استيراد CSV</h1>
        <p style={styles.subtitle}>استيراد البيانات من ملفات CSV</p>
      </header>

      <div style={styles.content}>
        {/* Step indicator */}
        <div style={styles.steps}>
          {(['upload', 'mapping', 'preview', 'importing', 'complete'] as Step[]).map((s, i) => (
            <div
              key={s}
              style={{
                ...styles.stepItem,
                ...(step === s ? styles.stepActive : {}),
                ...(['upload', 'mapping', 'preview', 'importing', 'complete'].indexOf(step) > i
                  ? styles.stepDone
                  : {}),
              }}
            >
              <span style={styles.stepNumber}>{i + 1}</span>
              <span style={styles.stepLabel}>
                {s === 'upload' && 'رفع الملف'}
                {s === 'mapping' && 'تعيين الأعمدة'}
                {s === 'preview' && 'مراجعة'}
                {s === 'importing' && 'الاستيراد'}
                {s === 'complete' && 'اكتمل'}
              </span>
            </div>
          ))}
        </div>

        {/* Step content */}
        {step === 'upload' && (
          <div style={styles.uploadSection}>
            <div style={styles.uploadBox}>
              <input
                type="file"
                accept=".csv"
                onChange={handleFileSelect}
                style={styles.fileInput}
                id="csv-file-input"
              />
              <label htmlFor="csv-file-input" style={styles.uploadLabel}>
                <span style={styles.uploadIcon}>📁</span>
                <span style={styles.uploadText}>اختر ملف CSV</span>
                <span style={styles.uploadHint}>أو اسحب الملف هنا</span>
              </label>
            </div>
          </div>
        )}

        {step === 'mapping' && parsedData && (
          <div style={styles.mappingSection}>
            <ColumnMapper
              csvHeaders={parsedData.headers}
              detectedMappings={headerMap}
              onMappingChange={handleMappingChange}
            />
            <div style={styles.actions}>
              <button onClick={handleReset} style={styles.cancelButton}>
                إلغاء
              </button>
              <button
                onClick={() => setStep('preview')}
                style={styles.primaryButton}
                disabled={headerMap.size === 0}
              >
                التالي: مراجعة
              </button>
            </div>
          </div>
        )}

        {step === 'preview' && parsedData && (
          <div style={styles.previewSection}>
            <h3 style={styles.sectionTitle}>معاينة البيانات</h3>
            <p style={styles.sectionInfo}>
              تم تحديد {headerMap.size} عمود. {parsedData.rows.length} سجل جاهز للاستيراد.
            </p>

            <div style={styles.previewTable}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>#</th>
                    {Array.from(headerMap.entries()).map(([csvHeader, schemaField]) => (
                      <th key={csvHeader} style={styles.th}>
                        {csvHeader} → {schemaField}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {parsedData.rows.slice(0, 5).map((row, rowIndex) => (
                    <tr key={rowIndex} style={styles.tr}>
                      <td style={styles.td}>{rowIndex + 1}</td>
                      {Array.from(headerMap.entries()).map(([csvHeader], colIndex) => (
                        <td key={colIndex} style={styles.td}>
                          {row[colIndex] || '-'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {parsedData.rows.length > 5 && (
              <p style={styles.moreRows}>
                ... and {parsedData.rows.length - 5} more rows
              </p>
            )}

            <div style={styles.actions}>
              <button onClick={() => setStep('mapping')} style={styles.cancelButton}>
                السابق
              </button>
              <button onClick={handleStartImport} style={styles.primaryButton}>
                بدء الاستيراد
              </button>
            </div>
          </div>
        )}

        {step === 'importing' && (
          <div style={styles.importingSection}>
            <ImportProgress
              current={importProgress.current}
              total={importProgress.total}
              errors={importProgress.errors}
            />
          </div>
        )}

        {step === 'complete' && (
          <div style={styles.completeSection}>
            <div style={styles.successIcon}>✓</div>
            <h2 style={styles.completeTitle}>تم الاستيراد بنجاح!</h2>
            <p style={styles.completeInfo}>
              تم استيراد {importProgress.total.toLocaleString()} سجل
              {importProgress.errors.length > 0 && (
                <span style={styles.errorInfo}>
                  {' '}
                  ({importProgress.errors.length} أخطاء)
                </span>
              )}
            </p>
            <div style={styles.completeActions}>
              <button onClick={handleReset} style={styles.secondaryButton}>
                استيراد ملف آخر
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: '100vh',
    backgroundColor: '#f8f9fa',
  },
  header: {
    backgroundColor: '#4f46e5',
    color: '#fff',
    padding: '24px',
    textAlign: 'center',
  },
  title: {
    fontSize: '28px',
    fontWeight: '700',
    marginBottom: '8px',
  },
  subtitle: {
    fontSize: '16px',
    opacity: 0.9,
  },
  content: {
    maxWidth: '900px',
    margin: '0 auto',
    padding: '24px',
  },
  steps: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '32px',
    padding: '16px',
    backgroundColor: '#fff',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
  },
  stepItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    color: '#6b6375',
  },
  stepActive: {
    color: '#4f46e5',
    fontWeight: '600',
  },
  stepDone: {
    color: '#16a34a',
  },
  stepNumber: {
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    backgroundColor: '#e5e5e5',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '600',
    fontSize: '14px',
  },
  stepLabel: {
    fontSize: '14px',
  },
  uploadSection: {
    display: 'flex',
    justifyContent: 'center',
    padding: '40px',
  },
  uploadBox: {
    position: 'relative',
  },
  fileInput: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    opacity: 0,
    cursor: 'pointer',
  },
  uploadLabel: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '60px 80px',
    border: '2px dashed #e5e5e5',
    borderRadius: '12px',
    cursor: 'pointer',
    backgroundColor: '#fff',
    transition: 'border-color 0.2s',
  },
  uploadIcon: {
    fontSize: '48px',
    marginBottom: '16px',
  },
  uploadText: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#1a1a2e',
    marginBottom: '8px',
  },
  uploadHint: {
    fontSize: '14px',
    color: '#6b6375',
  },
  mappingSection: {
    backgroundColor: '#fff',
    borderRadius: '12px',
    padding: '24px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
  },
  actions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
    marginTop: '24px',
    paddingTop: '16px',
    borderTop: '1px solid #e5e5e5',
  },
  cancelButton: {
    padding: '12px 24px',
    borderRadius: '8px',
    border: '1px solid #e5e5e5',
    backgroundColor: '#fff',
    fontSize: '14px',
    fontWeight: '500',
    color: '#6b6375',
    cursor: 'pointer',
  },
  primaryButton: {
    padding: '12px 24px',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: '#4f46e5',
    fontSize: '14px',
    fontWeight: '500',
    color: '#fff',
    cursor: 'pointer',
  },
  previewSection: {
    backgroundColor: '#fff',
    borderRadius: '12px',
    padding: '24px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
  },
  sectionTitle: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#1a1a2e',
    marginBottom: '8px',
  },
  sectionInfo: {
    fontSize: '14px',
    color: '#6b6375',
    marginBottom: '16px',
  },
  previewTable: {
    overflowX: 'auto',
    marginBottom: '16px',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '14px',
  },
  th: {
    padding: '12px',
    textAlign: 'right',
    backgroundColor: '#f8f9fa',
    borderBottom: '1px solid #e5e5e5',
    fontWeight: '600',
    color: '#1a1a2e',
    whiteSpace: 'nowrap',
  },
  tr: {
    borderBottom: '1px solid #e5e5e5',
  },
  td: {
    padding: '12px',
    color: '#1a1a2e',
  },
  moreRows: {
    fontSize: '14px',
    color: '#6b6375',
    textAlign: 'center',
    marginTop: '8px',
  },
  importingSection: {
    backgroundColor: '#fff',
    borderRadius: '12px',
    padding: '24px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
  },
  completeSection: {
    backgroundColor: '#fff',
    borderRadius: '12px',
    padding: '48px',
    textAlign: 'center',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
  },
  successIcon: {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    backgroundColor: '#dcfce7',
    color: '#166534',
    fontSize: '40px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 24px',
  },
  completeTitle: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#1a1a2e',
    marginBottom: '8px',
  },
  completeInfo: {
    fontSize: '16px',
    color: '#6b6375',
    marginBottom: '24px',
  },
  errorInfo: {
    color: '#dc2626',
  },
  completeActions: {
    display: 'flex',
    justifyContent: 'center',
    gap: '12px',
  },
  secondaryButton: {
    padding: '12px 24px',
    borderRadius: '8px',
    border: '1px solid #e5e5e5',
    backgroundColor: '#fff',
    fontSize: '14px',
    fontWeight: '500',
    color: '#1a1a2e',
    cursor: 'pointer',
  },
};