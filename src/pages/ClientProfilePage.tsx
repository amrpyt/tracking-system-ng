import { useEffect, useState } from 'react';
import { ChevronRight, Plus } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type {
  ClientRecord,
  DevicePermitRecord,
  ExcavationPermitRecord,
} from '../lib/types';

interface ClientProfilePageProps {
  clientId: string;
  onNavigate?: (path: string) => void;
}

export function ClientProfilePage({ clientId, onNavigate }: ClientProfilePageProps) {
  const [client, setClient] = useState<ClientRecord | null>(null);
  const [devicePermits, setDevicePermits] = useState<DevicePermitRecord[]>([]);
  const [excavationPermits, setExcavationPermits] = useState<ExcavationPermitRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const [clientRes, dpRes, epRes] = await Promise.all([
        supabase.from('clients').select('*').eq('id', clientId).single(),
        supabase.from('device_permits').select('*').eq('client_id', clientId),
        supabase.from('excavation_permits').select('*').eq('client_id', clientId),
      ]);

      if (!clientRes.error && clientRes.data) setClient(clientRes.data as ClientRecord);
      if (!dpRes.error) setDevicePermits(dpRes.data as DevicePermitRecord[]);
      if (!epRes.error) setExcavationPermits(epRes.data as ExcavationPermitRecord[]);
      setIsLoading(false);
    };

    fetchData();
  }, [clientId]);

  const handleBack = () => onNavigate?.('/clients');

  const getStatusClass = (status: string): string => {
    if (status === 'تم') return 'badge badge-success';
    if (status === 'ت') return 'badge badge-warning';
    if (status && status.trim()) return 'badge badge-info';
    return 'badge badge-neutral';
  };

  if (isLoading) {
    return (
      <div style={styles.container}>
        <header className="page-header">
          <button className="btn btn-ghost" onClick={handleBack}>
            <ChevronRight size={20} />
          </button>
          <h1 className="page-title">ملف العميل</h1>
        </header>
        <main className="page-content">
          <div style={styles.loadingContainer}>
            <div className="spinner" />
          </div>
        </main>
      </div>
    );
  }

  if (!client) {
    return (
      <div style={styles.container}>
        <header className="page-header">
          <button className="btn btn-ghost" onClick={handleBack}>
            <ChevronRight size={20} />
          </button>
          <h1 className="page-title">العميل غير موجود</h1>
        </header>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <header className="page-header">
        <button className="btn btn-ghost" onClick={handleBack}>
          <ChevronRight size={20} />
        </button>
        <h1 className="page-title">ملف العميل</h1>
      </header>

      <main className="page-content" style={styles.main}>
        {/* Client Info */}
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>معلومات العميل</h2>
          <div className="card" style={styles.infoCard}>
            <div style={styles.infoGrid}>
              <div style={styles.infoItem}>
                <span style={styles.infoLabel}>الاسم</span>
                <span style={styles.infoValue}>{client.name}</span>
              </div>
              <div style={styles.infoItem}>
                <span style={styles.infoLabel}>رقم القطعة</span>
                <span style={styles.infoValue} dir="ltr">{client.plot_number}</span>
              </div>
              <div style={styles.infoItem}>
                <span style={styles.infoLabel}>المنطقة</span>
                <span style={styles.infoValue}>{client.area}</span>
              </div>
            </div>
            {client.notes && (
              <div style={styles.notesSection}>
                <span style={styles.infoLabel}>ملاحظات</span>
                <p style={styles.notesText}>{client.notes}</p>
              </div>
            )}
          </div>
        </section>

        {/* Device Permits */}
        <section style={styles.section}>
          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>رخص الجهاز</h2>
            <button
              className="btn btn-outline btn-sm"
              onClick={() => onNavigate?.('/permits/device/new')}
            >
              <Plus size={16} />
              إضافة تصريح جهاز
            </button>
          </div>

          {devicePermits.length === 0 ? (
            <div className="empty-state" style={styles.emptyState}>
              <p className="empty-state-body">لا توجد تصاريح جهاز لهذا العميل</p>
            </div>
          ) : (
            <div style={styles.permitsList}>
              {devicePermits.map((permit) => (
                <div key={permit.id} className="card" style={styles.permitCard}>
                  <h3 style={styles.permitTitle}>رخصة جهاز</h3>
                  <div style={styles.checkpointsGrid}>
                    <div style={styles.checkpoint}>
                      <span style={styles.checkpointLabel}>تقديم التأمين</span>
                      <span className={getStatusClass(permit.insurance_submit || '')}>
                        {permit.insurance_submit || '—'}
                      </span>
                    </div>
                    <div style={styles.checkpoint}>
                      <span style={styles.checkpointLabel}>استلام التأمين</span>
                      <span className={getStatusClass(permit.insurance_receive || '')}>
                        {permit.insurance_receive || '—'}
                      </span>
                    </div>
                    <div style={styles.checkpoint}>
                      <span style={styles.checkpointLabel}>تاريخ التأمين</span>
                      <span className={getStatusClass(permit.insurance_date || '')}>
                        {permit.insurance_date || '—'}
                      </span>
                    </div>
                    <div style={styles.checkpoint}>
                      <span style={styles.checkpointLabel}>دفع التأمين</span>
                      <span className={getStatusClass(permit.insurance_payment || '')}>
                        {permit.insurance_payment || '—'}
                      </span>
                    </div>
                    <div style={styles.checkpoint}>
                      <span style={styles.checkpointLabel}>تقديم عداد المياه</span>
                      <span className={getStatusClass(permit.water_meter_submit || '')}>
                        {permit.water_meter_submit || '—'}
                      </span>
                    </div>
                    <div style={styles.checkpoint}>
                      <span style={styles.checkpointLabel}>دفع عداد المياه</span>
                      <span className={getStatusClass(permit.water_meter_payment || '')}>
                        {permit.water_meter_payment || '—'}
                      </span>
                    </div>
                    <div style={styles.checkpoint}>
                      <span style={styles.checkpointLabel}>تقديم الإشراف</span>
                      <span className={getStatusClass(permit.supervision_submit || '')}>
                        {permit.supervision_submit || '—'}
                      </span>
                    </div>
                    <div style={styles.checkpoint}>
                      <span style={styles.checkpointLabel}>استلام الإشراف</span>
                      <span className={getStatusClass(permit.supervision_receive || '')}>
                        {permit.supervision_receive || '—'}
                      </span>
                    </div>
                    <div style={styles.checkpoint}>
                      <span style={styles.checkpointLabel}>تصدير الإشراف</span>
                      <span className={getStatusClass(permit.supervision_export || '')}>
                        {permit.supervision_export || '—'}
                      </span>
                    </div>
                    <div style={styles.checkpoint}>
                      <span style={styles.checkpointLabel}>تقديم التعدين</span>
                      <span className={getStatusClass(permit.mining_submit || '')}>
                        {permit.mining_submit || '—'}
                      </span>
                    </div>
                    <div style={styles.checkpoint}>
                      <span style={styles.checkpointLabel}>دفع التعدين</span>
                      <span className={getStatusClass(permit.mining_payment || '')}>
                        {permit.mining_payment || '—'}
                      </span>
                    </div>
                    <div style={styles.checkpoint}>
                      <span style={styles.checkpointLabel}>المصروفات الكلية</span>
                      <span className={getStatusClass(permit.total_expense || '')}>
                        {permit.total_expense || '—'}
                      </span>
                    </div>
                    <div style={styles.checkpoint}>
                      <span style={styles.checkpointLabel}>المدفوع للمكتب</span>
                      <span className={getStatusClass(permit.paid_to_office || '')}>
                        {permit.paid_to_office || '—'}
                      </span>
                    </div>
                    <div style={styles.checkpoint}>
                      <span style={styles.checkpointLabel}>المبلغ المستحق</span>
                      <span className={getStatusClass(permit.amount_due || '')}>
                        {permit.amount_due || '—'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Excavation Permits */}
        <section style={styles.section}>
          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>تصاريح الحفر</h2>
            <button
              className="btn btn-outline btn-sm"
              onClick={() => onNavigate?.('/permits/excavation/new')}
            >
              <Plus size={16} />
              إضافة تصريح حفر
            </button>
          </div>

          {excavationPermits.length === 0 ? (
            <div className="empty-state" style={styles.emptyState}>
              <p className="empty-state-body">لا توجد تصاريح حفر لهذا العميل</p>
            </div>
          ) : (
            <div style={styles.permitsList}>
              {excavationPermits.map((permit) => (
                <div key={permit.id} className="card" style={styles.permitCard}>
                  <h3 style={styles.permitTitle}>رخصة حفر</h3>
                  <div style={styles.checkpointsGrid}>
                    <div style={styles.checkpoint}>
                      <span style={styles.checkpointLabel}>التقديم</span>
                      <span className={getStatusClass(permit.submission || '')}>
                        {permit.submission || '—'}
                      </span>
                    </div>
                    <div style={styles.checkpoint}>
                      <span style={styles.checkpointLabel}>دفع الرسوم</span>
                      <span className={getStatusClass(permit.fee_payment || '')}>
                        {permit.fee_payment || '—'}
                      </span>
                    </div>
                    <div style={styles.checkpoint}>
                      <span style={styles.checkpointLabel}>تقديم الإشراف</span>
                      <span className={getStatusClass(permit.supervision_submit || '')}>
                        {permit.supervision_submit || '—'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
        {/* Account Statement */}
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>كشف الحساب</h2>
          {devicePermits.length === 0 ? (
            <div className="card" style={styles.accountCard}>
              <p style={styles.emptyText}>لا توجد بيانات مالية لهذا العميل</p>
            </div>
          ) : (
            <div className="card" style={styles.accountCard}>
              <table style={styles.accountTable}>
                <thead>
                  <tr>
                    <th style={styles.accountTh}>التصريح</th>
                    <th style={styles.accountTh}>المصروفات الكلية</th>
                    <th style={styles.accountTh}>المدفوع للمكتب</th>
                    <th style={styles.accountTh}>المبلغ المستحق</th>
                  </tr>
                </thead>
                <tbody>
                  {devicePermits.map((permit) => (
                    <tr key={permit.id} style={styles.accountTr}>
                      <td style={styles.accountTd}>رخصة جهاز</td>
                      <td style={styles.accountTd}>{permit.total_expense || '—'}</td>
                      <td style={styles.accountTd}>{permit.paid_to_office || '—'}</td>
                      <td style={styles.accountTd}>{permit.amount_due || '—'}</td>
                    </tr>
                  ))}
                  {excavationPermits.map((permit) => (
                    <tr key={permit.id} style={styles.accountTr}>
                      <td style={styles.accountTd}>رخصة حفر</td>
                      <td style={styles.accountTd}>—</td>
                      <td style={styles.accountTd}>—</td>
                      <td style={styles.accountTd}>—</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {(() => {
                const totalAmountDue = devicePermits.reduce((sum, p) => sum + (parseFloat(p.amount_due) || 0), 0);
                const totalPaid = devicePermits.reduce((sum, p) => sum + (parseFloat(p.paid_to_office) || 0), 0);
                const balance = totalAmountDue - totalPaid;
                return (
                  <div style={styles.balanceRow}>
                    <span style={styles.balanceLabel}>الرصيد:</span>
                    <span style={styles.balanceValue}>{balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    <span style={styles.balanceDetail}>(المستحق: {totalAmountDue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} | المدفوع: {totalPaid.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })})</span>
                  </div>
                );
              })()}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: '100vh',
    backgroundColor: 'var(--bg)',
  },
  main: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: 'var(--space-6)',
  },
  loadingContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 'var(--space-12)',
  },
  section: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: 'var(--space-3)',
  },
  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 'var(--text-base)',
    fontWeight: 600,
    color: 'var(--text-h)',
    margin: 0,
  },
  infoCard: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: 'var(--space-4)',
  },
  infoGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
    gap: 'var(--space-4)',
  },
  infoItem: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: 'var(--space-1)',
  },
  infoLabel: {
    fontSize: 'var(--text-xs)',
    color: 'var(--text)',
    textAlign: 'right' as const,
  },
  infoValue: {
    fontSize: 'var(--text-sm)',
    fontWeight: 500,
    color: 'var(--text-h)',
    textAlign: 'right' as const,
  },
  notesSection: {
    paddingTop: 'var(--space-4)',
    borderTop: '1px solid var(--border)',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: 'var(--space-1)',
  },
  notesText: {
    fontSize: 'var(--text-sm)',
    color: 'var(--text-h)',
    margin: 0,
    textAlign: 'right' as const,
  },
  emptyState: {
    padding: 'var(--space-8)',
  },
  permitsList: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: 'var(--space-3)',
  },
  permitCard: {
    padding: 'var(--space-4)',
  },
  permitTitle: {
    fontSize: 'var(--text-sm)',
    fontWeight: 600,
    color: 'var(--text-h)',
    margin: '0 0 var(--space-3) 0',
  },
  checkpointsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
    gap: 'var(--space-3)',
  },
  checkpoint: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: 'var(--space-1)',
  },
  checkpointLabel: {
    fontSize: 'var(--text-xs)',
    color: 'var(--text)',
    textAlign: 'right' as const,
  },
  accountCard: {
    padding: 'var(--space-4)',
    overflowX: 'auto',
  },
  accountTable: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: 'var(--text-sm)',
  },
  accountTh: {
    padding: 'var(--space-2) var(--space-3)',
    textAlign: 'right',
    fontWeight: 600,
    color: 'var(--stone-200)',
    backgroundColor: 'var(--stone-800)',
    borderBottom: '2px solid var(--stone-700)',
    whiteSpace: 'nowrap',
  },
  accountTr: {
    borderBottom: '1px solid var(--border)',
  },
  accountTd: {
    padding: 'var(--space-2) var(--space-3)',
    color: 'var(--text)',
  },
  emptyText: {
    color: 'var(--text)',
    fontSize: 'var(--text-sm)',
    textAlign: 'center',
    padding: 'var(--space-4)',
    margin: 0,
  },
  balanceRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-2)',
    marginTop: 'var(--space-4)',
    paddingTop: 'var(--space-4)',
    borderTop: '1px solid var(--border)',
    fontSize: 'var(--text-sm)',
  },
  balanceLabel: {
    fontWeight: 600,
    color: 'var(--text-h)',
  },
  balanceValue: {
    fontWeight: 700,
    color: 'var(--amber)',
    fontSize: 'var(--text-base)',
  },
  balanceDetail: {
    color: 'var(--text)',
    fontSize: 'var(--text-xs)',
  },
};

export default ClientProfilePage;
