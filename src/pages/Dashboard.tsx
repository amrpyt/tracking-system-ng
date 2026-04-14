import { useEffect, useState, useMemo } from 'react';
import {
  Building2,
  FileText,
  Upload,
  Users,
  CheckCircle2,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/useAuth';
import type {
  DevicePermitRecord,
  ExcavationPermitRecord,
  ClientRecord,
} from '../lib/types';

// ─── Types ────────────────────────────────────────────────────────────────────

interface UnifiedPermit {
  id: string;
  type: 'device' | 'excavation';
  clientName: string;
  plotNumber: string;
  area: string;
  status: 'مكتمل' | 'قيد العمل';
  createdAt: string;
  client_id: string;
}

interface ProgressMetric {
  label: string;
  complete: number;
  total: number;
  percent: number;
}

interface QuickAction {
  label: string;
  desc: string;
  icon: React.ElementType;
  path: string;
  variant: 'default' | 'accent' | 'admin';
}

// ─── Helpers ───────────────────────────────────────────────────────────────────

function computeDeviceStatus(p: DevicePermitRecord): 'مكتمل' | 'قيد العمل' {
  const checkpoints = [p.insurance_submit, p.supervision_submit, p.mining_submit];
  return checkpoints.every((v) => v === 'yes') ? 'مكتمل' : 'قيد العمل';
}

function computeExcavationStatus(p: ExcavationPermitRecord): 'مكتمل' | 'قيد العمل' {
  const checkpoints = [p.submission, p.fee_payment, p.supervision_submit];
  return checkpoints.every((v) => v === 'yes') ? 'مكتمل' : 'قيد العمل';
}

function formatDate(dateStr?: string): string {
  if (!dateStr) return '—';
  try {
    return dateStr.split('T')[0];
  } catch {
    return dateStr;
  }
}

function formatGreeting(): { time: string; date: string } {
  const now = new Date();
  const hour = now.getHours();
  const time = hour < 12 ? 'صباح الخير' : hour < 17 ? 'مساء الخير' : 'مساء الخير';
  const date = now.toLocaleDateString('ar-EG', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  return { time, date };
}

function ProgressBar({ percent, colorClass }: { percent: number; colorClass?: string }) {
  return (
    <div className="dash-progress-track">
      <div
        className={`dash-progress-fill ${colorClass || ''}`}
        style={{ width: `${Math.max(4, percent)}%` }}
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
      />
    </div>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

interface DashboardProps {
  onNavigate?: (path: string) => void;
}

export function Dashboard({ onNavigate }: DashboardProps) {
  const { role } = useAuth();

  const [devicePermits, setDevicePermits] = useState<DevicePermitRecord[]>([]);
  const [excavationPermits, setExcavationPermits] = useState<ExcavationPermitRecord[]>([]);
  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const [dpRes, epRes, cRes] = await Promise.all([
        supabase.from('device_permits').select('*'),
        supabase.from('excavation_permits').select('*'),
        supabase.from('clients').select('*'),
      ]);
      if (!dpRes.error) setDevicePermits(dpRes.data as DevicePermitRecord[]);
      if (!epRes.error) setExcavationPermits(epRes.data as ExcavationPermitRecord[]);
      if (!cRes.error) setClients(cRes.data as ClientRecord[]);
      setIsLoading(false);
    };
    fetchData();
  }, []);

  const navigateTo = (path: string) => onNavigate?.(path);

  const clientMap = useMemo(() => {
    const map = new Map<string, ClientRecord>();
    clients.forEach((c) => map.set(c.id, c));
    return map;
  }, [clients]);

  const allPermits = useMemo<UnifiedPermit[]>(() => {
    const deviceItems: UnifiedPermit[] = devicePermits.map((p) => {
      const client = clientMap.get(p.client_id);
      return {
        id: p.id,
        type: 'device',
        clientName: client?.name || '—',
        plotNumber: client?.plot_number || '—',
        area: client?.area || '—',
        status: computeDeviceStatus(p),
        createdAt: formatDate(p.created_at),
        client_id: p.client_id,
      };
    });
    const excavationItems: UnifiedPermit[] = excavationPermits.map((p) => {
      const client = clientMap.get(p.client_id);
      return {
        id: p.id,
        type: 'excavation',
        clientName: client?.name || '—',
        plotNumber: client?.plot_number || '—',
        area: client?.area || '—',
        status: computeExcavationStatus(p),
        createdAt: formatDate(p.created_at),
        client_id: p.client_id,
      };
    });
    return [...deviceItems, ...excavationItems];
  }, [devicePermits, excavationPermits, clientMap]);

  const stats = useMemo(() => {
    const total = allPermits.length;
    const completed = allPermits.filter((p) => p.status === 'مكتمل').length;
    const inProgress = total - completed;
    const recent = allPermits.filter((p) => {
      if (!p.createdAt || p.createdAt === '—') return false;
      const d = new Date(p.createdAt);
      const seven = new Date();
      seven.setDate(seven.getDate() - 7);
      return d >= seven;
    }).length;
    return { total, completed, inProgress, recent };
  }, [allPermits]);

  const recentPermits = useMemo(() => {
    return [...allPermits]
      .filter((p) => p.createdAt && p.createdAt !== '—')
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
      .slice(0, 10);
  }, [allPermits]);

  const progressMetrics = useMemo<ProgressMetric[]>(() => {
    const dpLen = devicePermits.length;
    const epLen = excavationPermits.length;

    const insurance = {
      label: 'التأمين',
      complete: devicePermits.filter(
        (p) => p.insurance_submit === 'yes' && p.insurance_receive === 'yes' && p.insurance_payment === 'yes'
      ).length,
      total: dpLen,
      percent: dpLen > 0 ? Math.round((devicePermits.filter((p) => p.insurance_submit === 'yes' && p.insurance_receive === 'yes' && p.insurance_payment === 'yes').length / dpLen) * 100) : 0,
    };

    const excavation = {
      label: 'تصاريح الحفر',
      complete: excavationPermits.filter((p) => p.submission === 'yes' && p.fee_payment === 'yes').length,
      total: epLen,
      percent: epLen > 0 ? Math.round((excavationPermits.filter((p) => p.submission === 'yes' && p.fee_payment === 'yes').length / epLen) * 100) : 0,
    };

    const supervision = {
      label: 'الإشراف',
      complete:
        devicePermits.filter(
          (p) => p.supervision_submit === 'yes' && p.supervision_receive === 'yes' && p.supervision_export === 'yes'
        ).length +
        excavationPermits.filter((p) => p.supervision_submit === 'yes').length,
      total: dpLen + epLen,
      percent:
        dpLen + epLen > 0
          ? Math.round(
              ((devicePermits.filter(
                (p) => p.supervision_submit === 'yes' && p.supervision_receive === 'yes' && p.supervision_export === 'yes'
              ).length +
                excavationPermits.filter((p) => p.supervision_submit === 'yes').length) /
                (dpLen + epLen)) *
                100
            )
          : 0,
    };

    return [insurance, excavation, supervision];
  }, [devicePermits, excavationPermits]);

  const quickActions = useMemo<QuickAction[]>(() => {
    const base: QuickAction[] = [
      {
        label: 'العملاء',
        desc: 'عرض وإدارة بيانات العملاء',
        icon: Building2,
        path: '/clients',
        variant: 'default',
      },
      {
        label: 'الأذونات',
        desc: 'عرض وتصاريح الحفر والأجهزة',
        icon: FileText,
        path: '/permits',
        variant: 'default',
      },
      {
        label: 'استيراد CSV',
        desc: 'استيراد بيانات من ملف Excel',
        icon: Upload,
        path: '/import',
        variant: 'accent',
      },
    ];
    if (role === 'admin') {
      base.push({
        label: 'إدارة المستخدمين',
        desc: 'عرض وتعديل صلاحيات الموظفين',
        icon: Users,
        path: '/admin/users',
        variant: 'admin',
      });
    }
    return base;
  }, [role]);

  const { time, date } = formatGreeting();

  return (
    <div className="dash-root">
      {/* ── Header ── */}
      <header className="dash-header">
        <div className="dash-greeting">
          <p className="dash-time">{time}</p>
          <h1 className="dash-title">لوحة التحكم</h1>
          <p className="dash-date">{date}</p>
        </div>
      </header>

      <main className="dash-main">
        {/* ── Hero Stats Row ── */}
        {isLoading ? (
          <div className="dash-stats-row">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="dash-stat-skeleton skeleton" />
            ))}
          </div>
        ) : (
          <div className="dash-stats-row">
            <div className="dash-stat">
              <span className="dash-stat-value">{stats.total}</span>
              <span className="dash-stat-label">إجمالي التصاريح</span>
            </div>
            <div className="dash-stat">
              <span className="dash-stat-value dash-stat--complete">{stats.completed}</span>
              <span className="dash-stat-label">مكتمل</span>
            </div>
            <div className="dash-stat">
              <span className="dash-stat-value dash-stat--active">{stats.inProgress}</span>
              <span className="dash-stat-label">قيد العمل</span>
            </div>
            <div className="dash-stat">
              <span className="dash-stat-value dash-stat--recent">{stats.recent}</span>
              <span className="dash-stat-label">هذا الأسبوع</span>
            </div>
          </div>
        )}

        {/* ── Two-column layout ── */}
        <div className="dash-columns">
          {/* ── Left: Recent Permits ── */}
          <section className="dash-section dash-recent">
            <div className="dash-section-head">
              <h2 className="dash-section-title">آخر التصاريح</h2>
              <button
                className="dash-section-link"
                onClick={() => navigateTo('/permits')}
              >
                عرض الكل
                <ArrowRight size={14} />
              </button>
            </div>

            {isLoading ? (
              <div className="dash-recent-list">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="dash-recent-item-skeleton">
                    <div className="skeleton" style={{ height: '14px', width: '120px' }} />
                    <div className="skeleton" style={{ height: '12px', width: '80px' }} />
                  </div>
                ))}
              </div>
            ) : recentPermits.length === 0 ? (
              <div className="dash-empty">
                <FileText size={28} className="dash-empty-icon" />
                <p className="dash-empty-text">لا توجد تصاريح بعد</p>
                <button
                  className="dash-empty-cta btn btn-outline btn-sm"
                  onClick={() => navigateTo('/permits/device/new')}
                >
                  إضافة تصريح جهاز
                </button>
              </div>
            ) : (
              <div className="dash-recent-list">
                {recentPermits.map((permit) => (
                  <button
                    key={`${permit.type}-${permit.id}`}
                    className="dash-recent-item"
                    onClick={() => navigateTo(`/permits/${permit.type}/${permit.id}`)}
                  >
                    <div className="dash-recent-item-left">
                      <div className="dash-recent-client">{permit.clientName}</div>
                      <div className="dash-recent-meta">
                        <span className={`dash-type-dot dash-type-dot--${permit.type}`} />
                        <span>{permit.type === 'device' ? 'جهاز' : 'حفر'}</span>
                        <span className="dash-meta-sep">·</span>
                        <span>{permit.area}</span>
                        {permit.plotNumber && permit.plotNumber !== '—' && (
                          <>
                            <span className="dash-meta-sep">·</span>
                            <span>{permit.plotNumber}</span>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="dash-recent-item-right">
                      <span
                        className={`dash-status-badge dash-status-badge--${permit.status === 'مكتمل' ? 'complete' : 'active'}`}
                      >
                        {permit.status === 'مكتمل' ? (
                          <CheckCircle2 size={12} />
                        ) : (
                          <Clock size={12} />
                        )}
                        {permit.status}
                      </span>
                      <span className="dash-recent-date">{permit.createdAt}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* ── Right: Progress + Actions ── */}
          <div className="dash-right-col">
            {/* Progress */}
            <section className="dash-section dash-progress-section">
              <h2 className="dash-section-title">نسبة الإنجاز</h2>
              {isLoading ? (
                <div className="dash-progress-list">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="skeleton" style={{ height: '48px', borderRadius: '8px' }} />
                  ))}
                </div>
              ) : progressMetrics.every((m) => m.total === 0) ? (
                <div className="dash-empty">
                  <p className="dash-empty-text">لا توجد بيانات بعد</p>
                </div>
              ) : (
                <div className="dash-progress-list">
                  {progressMetrics.map((metric) => (
                    <div key={metric.label} className="dash-progress-item">
                      <div className="dash-progress-header">
                        <span className="dash-progress-label">{metric.label}</span>
                        <span className="dash-progress-count">
                          {metric.complete}/{metric.total}
                        </span>
                      </div>
                      <ProgressBar
                        percent={metric.percent}
                        colorClass={
                          metric.percent === 100
                            ? 'dash-progress-fill--complete'
                            : metric.percent > 0
                            ? 'dash-progress-fill--active'
                            : ''
                        }
                      />
                      <div className="dash-progress-pct">{metric.percent}%</div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Quick Actions */}
            <section className="dash-section dash-actions-section">
              <h2 className="dash-section-title">إجراءات سريعة</h2>
              <div className="dash-actions-list">
                {quickActions.map((action) => {
                  const Icon = action.icon;
                  return (
                    <button
                      key={action.path}
                      className={`dash-action-item dash-action-item--${action.variant}`}
                      onClick={() => navigateTo(action.path)}
                    >
                      <span className="dash-action-icon">
                        <Icon size={18} />
                      </span>
                      <span className="dash-action-text">
                        <span className="dash-action-label">{action.label}</span>
                        <span className="dash-action-desc">{action.desc}</span>
                      </span>
                      <ArrowRight size={16} className="dash-action-arrow" />
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
