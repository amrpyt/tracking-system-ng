import { useState } from 'react';
import { parseCSV, detectHeaders, batchImport } from '../lib/csvParser';
import { ColumnMapper } from '../components/import/ColumnMapper';
import { ImportProgress } from '../components/import/ImportProgress';
import { Upload, CheckCircle2 } from 'lucide-react';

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

    const progressIterator = batchImport(
      parsedData.rows,
      parsedData.headers,
      headerMap,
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

  const steps: Step[] = ['upload', 'mapping', 'preview', 'importing', 'complete'];
  const stepLabels = {
    upload: 'رفع الملف',
    mapping: 'تعيين الأعمدة',
    preview: 'مراجعة',
    importing: 'الاستيراد',
    complete: 'اكتمل',
  };

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <h1 style={styles.title}>استيراد CSV</h1>
        <p style={styles.subtitle}>استيراد البيانات من ملفات CSV</p>
      </header>

      <div style={styles.content}>
        {/* Step indicator */}
        <div className="card" style={styles.steps}>
          {steps.map((s, i) => (
            <div
              key={s}
              style={{
                ...styles.stepItem,
                ...(step === s ? styles.stepActive : {}),
                ...(steps.indexOf(step) > i ? styles.stepDone : {}),
              }}
            >
              <div style={styles.stepNumber}>{i + 1}</div>
              <span style={styles.stepLabel}>{stepLabels[s]}</span>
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
                <Upload size={48} style={styles.uploadIcon} />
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
              <button className="btn btn-outline" onClick={handleReset}>
                إلغاء
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => setStep('preview')}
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
                    <tr key={rowIndex}>
                      <td style={styles.td}>{rowIndex + 1}</td>
                      {Array.from(headerMap.entries()).map(([csvHeader]) => (
                        <td key={csvHeader} style={styles.td}>
                          {row[parsedData.headers.indexOf(csvHeader)] || '-'}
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
              <button className="btn btn-outline" onClick={() => setStep('mapping')}>
                السابق
              </button>
              <button className="btn btn-primary" onClick={handleStartImport}>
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
            <div style={styles.successIcon}>
              <CheckCircle2 size={40} color="var(--success)" />
            </div>
            <h2 style={styles.completeTitle}>تم الاستيراد بنجاح!</h2>
            <p style={styles.completeInfo}>
              تم استيراد {importProgress.total.toLocaleString()} سجل
              {importProgress.errors.length > 0 && (
                <span style={styles.errorInfo}>
                  {' '}({importProgress.errors.length} أخطاء)
                </span>
              )}
            </p>
            <div style={styles.completeActions}>
              <button className="btn btn-secondary" onClick={handleReset}>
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
    backgroundColor: 'var(--bg)',
  },
  header: {
    backgroundColor: 'var(--accent)',
    color: '#fff',
    padding: 'var(--space-6)',
    textAlign: 'center' as const,
  },
  title: {
    fontSize: 'var(--text-2xl)',
    fontWeight: 700,
    marginBottom: 'var(--space-2)',
    color: '#fff',
  },
  subtitle: {
    fontSize: 'var(--text-base)',
    opacity: 0.9,
    color: '#fff',
  },
  content: {
    maxWidth: '900px',
    margin: '0 auto',
    padding: 'var(--space-6)',
  },
  steps: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: 'var(--space-8)',
    padding: 'var(--space-4)',
    borderRadius: 'var(--radius-lg)',
  },
  stepItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-2)',
    color: 'var(--text)',
    flex: 1,
    justifyContent: 'center',
  },
  stepActive: {
    color: 'var(--accent)',
    fontWeight: 600,
  },
  stepDone: {
    color: 'var(--success)',
  },
  stepNumber: {
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    backgroundColor: 'var(--border)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 600,
    fontSize: 'var(--text-sm)',
  },
  stepLabel: {
    fontSize: 'var(--text-sm)',
  },
  uploadSection: {
    display: 'flex',
    justifyContent: 'center',
    padding: 'var(--space-10)',
  },
  uploadBox: {
    position: 'relative' as const,
  },
  fileInput: {
    position: 'absolute' as const,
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
    padding: 'var(--space-16) var(--space-10)',
    border: '2px dashed var(--border)',
    borderRadius: 'var(--radius-lg)',
    cursor: 'pointer',
    backgroundColor: 'var(--bg)',
    transition: 'border-color var(--transition-base)',
  },
  uploadIcon: {
    marginBottom: 'var(--space-4)',
    color: 'var(--accent)',
    opacity: 0.6,
  },
  uploadText: {
    fontSize: 'var(--text-lg)',
    fontWeight: 600,
    color: 'var(--text-h)',
    marginBottom: 'var(--space-2)',
  },
  uploadHint: {
    fontSize: 'var(--text-sm)',
    color: 'var(--text)',
  },
  mappingSection: {
    backgroundColor: 'var(--bg)',
    borderRadius: 'var(--radius-lg)',
    padding: 'var(--space-6)',
    boxShadow: 'var(--shadow-sm)',
    border: '1px solid var(--border)',
  },
  actions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: 'var(--space-3)',
    marginTop: 'var(--space-6)',
    paddingTop: 'var(--space-4)',
    borderTop: '1px solid var(--border)',
  },
  previewSection: {
    backgroundColor: 'var(--bg)',
    borderRadius: 'var(--radius-lg)',
    padding: 'var(--space-6)',
    boxShadow: 'var(--shadow-sm)',
    border: '1px solid var(--border)',
  },
  sectionTitle: {
    fontSize: 'var(--text-lg)',
    fontWeight: 600,
    color: 'var(--text-h)',
    marginBottom: 'var(--space-2)',
  },
  sectionInfo: {
    fontSize: 'var(--text-sm)',
    color: 'var(--text)',
    marginBottom: 'var(--space-4)',
  },
  previewTable: {
    overflowX: 'auto' as const,
    marginBottom: 'var(--space-4)',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: 'var(--text-sm)',
  },
  th: {
    padding: 'var(--space-3)',
    textAlign: 'right' as const,
    backgroundColor: 'rgba(0,0,0,0.02)',
    borderBottom: '1px solid var(--border)',
    fontWeight: 600,
    color: 'var(--text-h)',
    whiteSpace: 'nowrap' as const,
  },
  td: {
    padding: 'var(--space-3)',
    color: 'var(--text-h)',
    borderBottom: '1px solid var(--border)',
  },
  moreRows: {
    fontSize: 'var(--text-sm)',
    color: 'var(--text)',
    textAlign: 'center' as const,
    marginTop: 'var(--space-2)',
  },
  importingSection: {
    backgroundColor: 'var(--bg)',
    borderRadius: 'var(--radius-lg)',
    padding: 'var(--space-6)',
    boxShadow: 'var(--shadow-sm)',
    border: '1px solid var(--border)',
  },
  completeSection: {
    backgroundColor: 'var(--bg)',
    borderRadius: 'var(--radius-lg)',
    padding: 'var(--space-12)',
    textAlign: 'center' as const,
    boxShadow: 'var(--shadow-sm)',
    border: '1px solid var(--border)',
  },
  successIcon: {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    backgroundColor: 'var(--success-bg)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto var(--space-6)',
  },
  completeTitle: {
    fontSize: 'var(--text-2xl)',
    fontWeight: 700,
    color: 'var(--text-h)',
    marginBottom: 'var(--space-2)',
  },
  completeInfo: {
    fontSize: 'var(--text-base)',
    color: 'var(--text)',
    marginBottom: 'var(--space-6)',
  },
  errorInfo: {
    color: 'var(--error)',
  },
  completeActions: {
    display: 'flex',
    justifyContent: 'center',
    gap: 'var(--space-3)',
  },
};

export default ImportPage;
