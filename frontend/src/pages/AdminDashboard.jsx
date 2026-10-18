/**
 * AdminDashboard.jsx
 * Full analytics dashboard for authorized administrators.
 * All data sourced from server-verified API endpoints.
 * No fabricated data — empty states shown when data is absent.
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer
} from 'recharts';
import {
  Activity, Shield, Link2, Lock, BookOpen, BarChart3,
  Compass, Server, LogOut, RefreshCw, Trash2, AlertCircle,
  CheckCircle2, Clock, ChevronLeft, ChevronRight, Filter,
  Database, Cpu, Zap, Users, TrendingUp
} from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';
import {
  fetchAdminOverview,
  fetchAdminUrlAnalytics,
  fetchAdminPasswordAnalytics,
  fetchAdminQuizAnalytics,
  fetchAdminKnowledgeAnalytics,
  fetchAdminRecommendationsAnalytics,
  fetchAdminAuditLogs,
  purgeAdminAuditLogs,
  fetchAdminSystemHealth,
} from '../services/api';

/* ─────────────────────── palette ─────────────────────── */
const C = {
  green:   '#00F5A0',
  cyan:    '#00D9FF',
  warning: '#FFB547',
  danger:  '#FF4D6D',
  muted:   '#8FA3B8',
  text:    '#E8F1FF',
  card:    '#0B1420',
  elevated:'#101D2B',
  border:  '#1B3045',
};

const PIE_COLORS = [C.green, C.warning, C.danger, C.cyan, '#A78BFA'];

/* ─────────────────────── helpers ─────────────────────── */
const RANGE_OPTIONS = [
  { label: '7 Days',  value: '7d'  },
  { label: '30 Days', value: '30d' },
  { label: '90 Days', value: '90d' },
];

function SectionHeading({ icon: Icon, label, color = C.green }) {
  return (
    <div style={{ display:'flex', alignItems:'center', gap:'0.65rem', marginBottom:'1.25rem' }}>
      <div style={{
        width:32, height:32, borderRadius:6,
        backgroundColor:`${color}12`,
        border:`1px solid ${color}30`,
        display:'flex', alignItems:'center', justifyContent:'center',
        color, flexShrink:0
      }}>
        <Icon size={16} />
      </div>
      <h2 style={{ fontSize:'1rem', fontWeight:600, color:C.text }}>{label}</h2>
    </div>
  );
}

function MetricCard({ label, value, sub, color = C.green, icon: Icon }) {
  return (
    <div style={{
      backgroundColor:C.card,
      border:`1px solid ${C.border}`,
      borderRadius:8,
      padding:'1.1rem 1.25rem',
      display:'flex', flexDirection:'column', gap:'0.5rem',
    }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
        <span style={{ fontSize:'0.78rem', color:C.muted, fontWeight:500, textTransform:'uppercase', letterSpacing:'0.04em' }}>
          {label}
        </span>
        {Icon && (
          <div style={{ color, opacity:0.7 }}>
            <Icon size={16} />
          </div>
        )}
      </div>
      <div style={{ fontSize:'1.75rem', fontWeight:700, color, lineHeight:1 }}>
        {value ?? '—'}
      </div>
      {sub && <div style={{ fontSize:'0.76rem', color:C.muted }}>{sub}</div>}
    </div>
  );
}

function EmptyState({ message = 'No data available yet.' }) {
  return (
    <div style={{
      padding:'3rem 1rem', textAlign:'center',
      color:C.muted, fontSize:'0.875rem', fontStyle:'italic'
    }}>
      <Database size={28} style={{ margin:'0 auto 0.75rem', color:C.border }} />
      <div>{message}</div>
    </div>
  );
}

function ChartCard({ title, children, minHeight = 240 }) {
  return (
    <div style={{
      backgroundColor:C.card, border:`1px solid ${C.border}`,
      borderRadius:8, padding:'1.25rem', minHeight,
    }}>
      {title && (
        <div style={{ fontSize:'0.85rem', fontWeight:600, color:C.text, marginBottom:'1rem' }}>
          {title}
        </div>
      )}
      {children}
    </div>
  );
}

const tooltipStyle = {
  contentStyle: { backgroundColor:C.elevated, border:`1px solid ${C.border}`, borderRadius:6, fontSize:'0.78rem' },
  itemStyle: { color:C.text },
  labelStyle: { color:C.muted },
};

/* ─────────────────────── status badge ─────────────────── */
function StatusBadge({ status }) {
  const map = {
    success:  { label:'SUCCESS',  bg:'rgba(0,245,160,0.12)',  color:C.green   },
    warning:  { label:'WARNING',  bg:'rgba(255,181,71,0.12)', color:C.warning },
    error:    { label:'ERROR',    bg:'rgba(255,77,109,0.12)', color:C.danger  },
    info:     { label:'INFO',     bg:'rgba(0,217,255,0.12)',  color:C.cyan    },
    critical: { label:'CRITICAL', bg:'rgba(255,77,109,0.18)', color:C.danger  },
  };
  const s = map[status] || map.info;
  return (
    <span style={{
      padding:'0.15rem 0.55rem', borderRadius:4,
      backgroundColor:s.bg, color:s.color,
      fontSize:'0.7rem', fontWeight:700, fontFamily:'var(--font-mono)',
      letterSpacing:'0.03em', whiteSpace:'nowrap'
    }}>
      {s.label}
    </span>
  );
}

/* ═══════════════════════ MAIN COMPONENT ══════════════════ */
export default function AdminDashboard({ setActivePage }) {
  const { adminUser, logout } = useAdminAuth();
  const [range, setRange] = useState('30d');

  const [overview,  setOverview]  = useState(null);
  const [urlData,   setUrlData]   = useState(null);
  const [pwdData,   setPwdData]   = useState(null);
  const [quizData,  setQuizData]  = useState(null);
  const [knData,    setKnData]    = useState(null);
  const [recData,   setRecData]   = useState(null);
  const [health,    setHealth]    = useState(null);
  const [logs,      setLogs]      = useState([]);
  const [logsMeta,  setLogsMeta]  = useState({ total:0, page:1, totalPages:1 });
  const [logsPage,  setLogsPage]  = useState(1);
  const [logsCategory, setLogsCategory] = useState('all');

  const [loadingAll, setLoadingAll] = useState(true);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [error, setError] = useState('');
  const [purgeConfirm, setPurgeConfirm] = useState(false);
  const [purgeMsg, setPurgeMsg] = useState('');

  /* ── fetch all analytics ── */
  const fetchAll = useCallback(async () => {
    setLoadingAll(true);
    setError('');
    try {
      const [ov, url, pwd, quiz, kn, rec, sys] = await Promise.all([
        fetchAdminOverview(range),
        fetchAdminUrlAnalytics(range),
        fetchAdminPasswordAnalytics(range),
        fetchAdminQuizAnalytics(range),
        fetchAdminKnowledgeAnalytics(range),
        fetchAdminRecommendationsAnalytics(range),
        fetchAdminSystemHealth(),
      ]);
      setOverview(ov);
      setUrlData(url);
      setPwdData(pwd);
      setQuizData(quiz);
      setKnData(kn);
      setRecData(rec);
      setHealth(sys);
    } catch (e) {
      setError('Failed to load analytics data. Your session may have expired.');
    } finally {
      setLoadingAll(false);
    }
  }, [range]);

  /* ── fetch audit logs ── */
  const fetchLogs = useCallback(async (page = 1, cat = logsCategory) => {
    setLoadingLogs(true);
    try {
      const data = await fetchAdminAuditLogs(page, 15, cat);
      setLogs(data.logs || []);
      setLogsMeta({ total: data.total || 0, page: data.page || 1, totalPages: data.totalPages || 1 });
      setLogsPage(page);
    } catch {
      /* keep existing logs on error */
    } finally {
      setLoadingLogs(false);
    }
  }, [logsCategory]);

  useEffect(() => { fetchAll(); }, [fetchAll]);
  useEffect(() => { fetchLogs(1, logsCategory); }, [range, logsCategory]);

  /* ── purge ── */
  const handlePurge = async () => {
    try {
      const result = await purgeAdminAuditLogs(30);
      setPurgeMsg(`Purged ${result.deleted ?? 0} log entries older than 30 days.`);
      setPurgeConfirm(false);
      fetchLogs(1);
    } catch {
      setPurgeMsg('Purge failed. Please try again.');
    }
    setTimeout(() => setPurgeMsg(''), 5000);
  };

  /* ── logout ── */
  const handleLogout = async () => {
    await logout();
  };

  /* ──────────────────── RENDER ──────────────────── */
  return (
    <div style={{ maxWidth:1300, margin:'0 auto', padding:'1.5rem' }}>

      {/* ── TOP BAR ── */}
      <div style={{
        display:'flex', alignItems:'center', justifyContent:'space-between',
        marginBottom:'1.75rem', flexWrap:'wrap', gap:'1rem'
      }}>
        <div>
          <h1 style={{ fontSize:'1.5rem', fontWeight:700, color:C.text, letterSpacing:'-0.02em', marginBottom:'0.2rem' }}>
            Admin Dashboard
          </h1>
          <p style={{ fontSize:'0.8rem', color:C.muted }}>
            Authenticated as <span style={{ color:C.green, fontFamily:'var(--font-mono)' }}>{adminUser?.username ?? 'admin'}</span>
            {' · '}Session expires in 2h · All data is real-time from the backend
          </p>
        </div>

        <div style={{ display:'flex', alignItems:'center', gap:'0.75rem', flexWrap:'wrap' }}>
          {/* Date range selector */}
          <div style={{ display:'flex', gap:'0.35rem' }}>
            {RANGE_OPTIONS.map(opt => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setRange(opt.value)}
                style={{
                  padding:'0.4rem 0.85rem',
                  borderRadius:6,
                  border:'1px solid',
                  borderColor: range === opt.value ? 'rgba(0,245,160,0.5)' : C.border,
                  backgroundColor: range === opt.value ? 'rgba(0,245,160,0.1)' : C.card,
                  color: range === opt.value ? C.green : C.muted,
                  fontSize:'0.8rem', fontWeight:600, cursor:'pointer',
                  transition:'all 0.15s ease'
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Refresh */}
          <button
            type="button"
            onClick={fetchAll}
            disabled={loadingAll}
            title="Refresh data"
            style={{
              width:36, height:36, display:'flex', alignItems:'center', justifyContent:'center',
              borderRadius:6, border:`1px solid ${C.border}`, backgroundColor:C.card,
              color:C.muted, cursor:'pointer', transition:'all 0.15s ease'
            }}
          >
            <RefreshCw size={15} style={{ animation: loadingAll ? 'spin 0.9s linear infinite' : 'none' }} />
          </button>

          {/* Logout */}
          <button
            type="button"
            onClick={handleLogout}
            style={{
              display:'flex', alignItems:'center', gap:'0.45rem',
              padding:'0.45rem 1rem', borderRadius:6,
              border:'1px solid rgba(255,77,109,0.35)',
              backgroundColor:'rgba(255,77,109,0.07)',
              color:C.danger, fontSize:'0.82rem', fontWeight:600,
              cursor:'pointer', transition:'all 0.15s ease'
            }}
          >
            <LogOut size={14} /> Logout
          </button>
        </div>
      </div>

      {/* ── ERROR ── */}
      {error && (
        <div style={{
          display:'flex', alignItems:'center', gap:'0.65rem',
          padding:'0.85rem 1rem', marginBottom:'1.5rem',
          backgroundColor:'rgba(255,77,109,0.1)', border:'1px solid rgba(255,77,109,0.35)',
          borderRadius:8, color:C.danger, fontSize:'0.85rem'
        }}>
          <AlertCircle size={17} style={{ flexShrink:0 }} />
          {error}
        </div>
      )}

      {/* ── LOADING SKELETON ── */}
      {loadingAll && !overview ? (
        <div style={{ textAlign:'center', padding:'4rem 0', color:C.muted }}>
          <RefreshCw size={28} style={{ animation:'spin 0.9s linear infinite', margin:'0 auto 1rem' }} />
          <div style={{ fontSize:'0.9rem' }}>Loading analytics data…</div>
        </div>
      ) : (
        <>
          {/* ══ SECTION: OVERVIEW SUMMARY CARDS ══ */}
          <div style={{ marginBottom:'2.5rem' }}>
            <SectionHeading icon={TrendingUp} label="Overview — Summary" />
            <div style={{
              display:'grid',
              gridTemplateColumns:'repeat(auto-fill, minmax(180px, 1fr))',
              gap:'1rem'
            }}>
              <MetricCard label="Total Events" value={overview?.totalEvents ?? 0} icon={Activity} color={C.cyan} sub="All telemetry events" />
              <MetricCard label="URL Scans" value={overview?.urlScans ?? 0} icon={Link2} color={C.green} sub={`${overview?.highRiskScans ?? 0} high-risk`} />
              <MetricCard label="Password Audits" value={overview?.passwordAudits ?? 0} icon={Lock} color={C.cyan} sub="Strength evaluations" />
              <MetricCard label="Quiz Attempts" value={overview?.quizAttempts ?? 0} icon={Shield} color={C.warning} sub={`Avg score: ${overview?.avgQuizScore ?? '—'}%`} />
              <MetricCard label="Knowledge Views" value={overview?.knowledgeViews ?? 0} icon={BookOpen} color={C.green} sub="Module completions" />
              <MetricCard label="Recommendations" value={overview?.recommendationTriggers ?? 0} icon={Compass} color={C.muted} sub="Rule triggers" />
            </div>
          </div>

          {/* ══ SECTION: URL SCANNER ══ */}
          <div style={{ marginBottom:'2.5rem' }}>
            <SectionHeading icon={Link2} label="URL / Link Scanner Analytics" />
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(340px, 1fr))', gap:'1rem' }}>

              {/* Scans over time */}
              <ChartCard title="Scans Over Time">
                {urlData?.scanTimeSeries?.length > 0 ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <LineChart data={urlData.scanTimeSeries} margin={{ top:4, right:8, bottom:0, left:0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
                      <XAxis dataKey="date" tick={{ fill:C.muted, fontSize:11 }} />
                      <YAxis tick={{ fill:C.muted, fontSize:11 }} allowDecimals={false} />
                      <Tooltip {...tooltipStyle} />
                      <Line type="monotone" dataKey="count" stroke={C.green} dot={false} strokeWidth={2} name="Scans" />
                    </LineChart>
                  </ResponsiveContainer>
                ) : <EmptyState message="No scan time series data yet." />}
              </ChartCard>

              {/* Risk distribution */}
              <ChartCard title="Risk Distribution">
                {urlData?.riskDistribution?.length > 0 ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie
                        data={urlData.riskDistribution}
                        dataKey="value"
                        nameKey="name"
                        cx="50%" cy="50%"
                        outerRadius={75}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        labelLine={false}
                      >
                        {urlData.riskDistribution.map((entry, i) => (
                          <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip {...tooltipStyle} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : <EmptyState message="No risk distribution data yet." />}
              </ChartCard>

              {/* Top indicators */}
              <ChartCard title="Top Risk Indicators" minHeight={220}>
                {urlData?.topIndicators?.length > 0 ? (
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={urlData.topIndicators} layout="vertical" margin={{ left:8 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={C.border} horizontal={false} />
                      <XAxis type="number" tick={{ fill:C.muted, fontSize:11 }} allowDecimals={false} />
                      <YAxis type="category" dataKey="indicator" tick={{ fill:C.muted, fontSize:11 }} width={160} />
                      <Tooltip {...tooltipStyle} />
                      <Bar dataKey="count" fill={C.warning} name="Count" radius={[0, 3, 3, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : <EmptyState message="No indicator data yet." />}
              </ChartCard>

            </div>
          </div>

          {/* ══ SECTION: PASSWORD AUDITOR ══ */}
          <div style={{ marginBottom:'2.5rem' }}>
            <SectionHeading icon={Lock} label="Password Auditor Analytics" color={C.cyan} />
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(340px, 1fr))', gap:'1rem' }}>

              <ChartCard title="Strength Tier Distribution">
                {pwdData?.tierDistribution?.length > 0 ? (
                  <ResponsiveContainer width="100%" height={210}>
                    <BarChart data={pwdData.tierDistribution} margin={{ top:4, right:8, bottom:0, left:0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
                      <XAxis dataKey="tier" tick={{ fill:C.muted, fontSize:11 }} />
                      <YAxis tick={{ fill:C.muted, fontSize:11 }} allowDecimals={false} />
                      <Tooltip {...tooltipStyle} />
                      <Bar dataKey="count" name="Audits" radius={[3, 3, 0, 0]}>
                        {pwdData.tierDistribution.map((entry, i) => (
                          <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : <EmptyState message="No password audit data yet." />}
              </ChartCard>

              <ChartCard title="Audits Over Time">
                {pwdData?.auditTimeSeries?.length > 0 ? (
                  <ResponsiveContainer width="100%" height={210}>
                    <LineChart data={pwdData.auditTimeSeries} margin={{ top:4, right:8, bottom:0, left:0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
                      <XAxis dataKey="date" tick={{ fill:C.muted, fontSize:11 }} />
                      <YAxis tick={{ fill:C.muted, fontSize:11 }} allowDecimals={false} />
                      <Tooltip {...tooltipStyle} />
                      <Line type="monotone" dataKey="count" stroke={C.cyan} dot={false} strokeWidth={2} name="Audits" />
                    </LineChart>
                  </ResponsiveContainer>
                ) : <EmptyState message="No time series data yet." />}
              </ChartCard>

            </div>
          </div>

          {/* ══ SECTION: QUIZ ══ */}
          <div style={{ marginBottom:'2.5rem' }}>
            <SectionHeading icon={Shield} label="Threat Readiness Quiz Analytics" color={C.warning} />
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(340px, 1fr))', gap:'1rem' }}>

              <ChartCard title="Attempts Over Time">
                {quizData?.attemptTimeSeries?.length > 0 ? (
                  <ResponsiveContainer width="100%" height={210}>
                    <LineChart data={quizData.attemptTimeSeries} margin={{ top:4, right:8, bottom:0, left:0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
                      <XAxis dataKey="date" tick={{ fill:C.muted, fontSize:11 }} />
                      <YAxis tick={{ fill:C.muted, fontSize:11 }} allowDecimals={false} />
                      <Tooltip {...tooltipStyle} />
                      <Line type="monotone" dataKey="count" stroke={C.warning} dot={false} strokeWidth={2} name="Attempts" />
                    </LineChart>
                  </ResponsiveContainer>
                ) : <EmptyState message="No quiz attempt data yet." />}
              </ChartCard>

              <ChartCard title="Topic Mastery (%)">
                {quizData?.topicMastery?.length > 0 ? (
                  <ResponsiveContainer width="100%" height={210}>
                    <BarChart data={quizData.topicMastery} layout="vertical" margin={{ left:8 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={C.border} horizontal={false} />
                      <XAxis type="number" domain={[0,100]} tick={{ fill:C.muted, fontSize:11 }} />
                      <YAxis type="category" dataKey="topic" tick={{ fill:C.muted, fontSize:11 }} width={140} />
                      <Tooltip {...tooltipStyle} formatter={v => `${v}%`} />
                      <Bar dataKey="mastery" fill={C.green} name="Avg mastery %" radius={[0, 3, 3, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : <EmptyState message="No mastery data yet." />}
              </ChartCard>

              {/* Score distribution badges */}
              {quizData?.scoreDistribution && (
                <ChartCard title="Score Distribution">
                  <div style={{ display:'flex', flexDirection:'column', gap:'0.65rem' }}>
                    {Object.entries(quizData.scoreDistribution).map(([range, count]) => (
                      <div key={range} style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                        <span style={{ fontSize:'0.83rem', color:C.muted }}>{range}</span>
                        <span style={{
                          padding:'0.15rem 0.65rem', borderRadius:4,
                          backgroundColor:'rgba(0,245,160,0.1)', color:C.green,
                          fontSize:'0.78rem', fontWeight:700, fontFamily:'var(--font-mono)'
                        }}>{count}</span>
                      </div>
                    ))}
                  </div>
                </ChartCard>
              )}

            </div>
          </div>

          {/* ══ SECTION: KNOWLEDGE HUB ══ */}
          <div style={{ marginBottom:'2.5rem' }}>
            <SectionHeading icon={BookOpen} label="Knowledge Hub Analytics" />
            <ChartCard title="Module Completions by Topic" minHeight={220}>
              {knData?.moduleCompletions?.length > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={knData.moduleCompletions} layout="vertical" margin={{ left:8 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={C.border} horizontal={false} />
                    <XAxis type="number" tick={{ fill:C.muted, fontSize:11 }} allowDecimals={false} />
                    <YAxis type="category" dataKey="topic" tick={{ fill:C.muted, fontSize:11 }} width={170} />
                    <Tooltip {...tooltipStyle} />
                    <Bar dataKey="completions" fill={C.green} name="Completions" radius={[0, 3, 3, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : <EmptyState message="No Knowledge Hub data yet." />}
            </ChartCard>
          </div>

          {/* ══ SECTION: RECOMMENDATIONS ══ */}
          <div style={{ marginBottom:'2.5rem' }}>
            <SectionHeading icon={Compass} label="Recommendations Analytics" color={C.muted} />
            <ChartCard title="Top Rule Triggers" minHeight={220}>
              {recData?.ruleTriggers?.length > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={recData.ruleTriggers} layout="vertical" margin={{ left:8 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={C.border} horizontal={false} />
                    <XAxis type="number" tick={{ fill:C.muted, fontSize:11 }} allowDecimals={false} />
                    <YAxis type="category" dataKey="rule" tick={{ fill:C.muted, fontSize:11 }} width={200} />
                    <Tooltip {...tooltipStyle} />
                    <Bar dataKey="count" fill={C.cyan} name="Triggers" radius={[0, 3, 3, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : <EmptyState message="No recommendation trigger data yet." />}
            </ChartCard>
          </div>

          {/* ══ SECTION: SYSTEM HEALTH ══ */}
          <div style={{ marginBottom:'2.5rem' }}>
            <SectionHeading icon={Server} label="System Health" color={C.cyan} />
            {health ? (
              <div style={{
                display:'grid',
                gridTemplateColumns:'repeat(auto-fill, minmax(200px, 1fr))',
                gap:'1rem'
              }}>
                <MetricCard
                  label="API Status"
                  value={health.status?.toUpperCase() ?? '—'}
                  icon={Zap}
                  color={health.status === 'ok' ? C.green : C.danger}
                  sub="Backend heartbeat"
                />
                <MetricCard
                  label="Database"
                  value={health.database?.toUpperCase() ?? '—'}
                  icon={Database}
                  color={health.database === 'connected' ? C.green : C.warning}
                  sub="Supabase PostgreSQL"
                />
                <MetricCard
                  label="Uptime"
                  value={health.uptime ? `${Math.floor(health.uptime / 60)}m` : '—'}
                  icon={Clock}
                  color={C.cyan}
                  sub="Server process uptime"
                />
                <MetricCard
                  label="Memory"
                  value={health.memoryMB ? `${health.memoryMB} MB` : '—'}
                  icon={Cpu}
                  color={C.muted}
                  sub="Heap used"
                />
              </div>
            ) : <EmptyState message="System health data unavailable." />}
          </div>

          {/* ══ SECTION: AUDIT LOGS ══ */}
          <div style={{ marginBottom:'3rem' }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'1.25rem', flexWrap:'wrap', gap:'1rem' }}>
              <SectionHeading icon={Activity} label="Activity Audit Log" />

              {/* Category filter */}
              <div style={{ display:'flex', alignItems:'center', gap:'0.65rem', flexWrap:'wrap' }}>
                <div style={{ display:'flex', alignItems:'center', gap:'0.4rem', color:C.muted, fontSize:'0.8rem' }}>
                  <Filter size={14} /> Filter:
                </div>
                {['all','url_scan','password_audit','quiz_submission','knowledge','recommendation'].map(cat => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => { setLogsCategory(cat); }}
                    style={{
                      padding:'0.3rem 0.7rem', borderRadius:5,
                      border:'1px solid',
                      borderColor: logsCategory === cat ? 'rgba(0,245,160,0.5)' : C.border,
                      backgroundColor: logsCategory === cat ? 'rgba(0,245,160,0.1)' : 'transparent',
                      color: logsCategory === cat ? C.green : C.muted,
                      fontSize:'0.75rem', fontWeight:600, cursor:'pointer',
                      transition:'all 0.14s ease'
                    }}
                  >
                    {cat === 'all' ? 'All' : cat.replace('_',' ')}
                  </button>
                ))}

                {/* Purge */}
                {!purgeConfirm ? (
                  <button
                    type="button"
                    onClick={() => setPurgeConfirm(true)}
                    style={{
                      display:'flex', alignItems:'center', gap:'0.4rem',
                      padding:'0.3rem 0.75rem', borderRadius:5,
                      border:'1px solid rgba(255,77,109,0.35)',
                      backgroundColor:'rgba(255,77,109,0.07)',
                      color:C.danger, fontSize:'0.75rem', fontWeight:600,
                      cursor:'pointer', transition:'all 0.14s ease'
                    }}
                  >
                    <Trash2 size={13} /> Purge
                  </button>
                ) : (
                  <div style={{ display:'flex', gap:'0.4rem' }}>
                    <button
                      type="button"
                      onClick={handlePurge}
                      style={{
                        padding:'0.3rem 0.75rem', borderRadius:5,
                        border:'1px solid rgba(255,77,109,0.6)',
                        backgroundColor:'rgba(255,77,109,0.15)',
                        color:C.danger, fontSize:'0.75rem', fontWeight:700,
                        cursor:'pointer'
                      }}
                    >
                      Confirm purge
                    </button>
                    <button
                      type="button"
                      onClick={() => setPurgeConfirm(false)}
                      style={{
                        padding:'0.3rem 0.6rem', borderRadius:5,
                        border:`1px solid ${C.border}`,
                        backgroundColor:C.card, color:C.muted,
                        fontSize:'0.75rem', cursor:'pointer'
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>

            {purgeMsg && (
              <div style={{
                padding:'0.65rem 1rem', marginBottom:'1rem',
                backgroundColor:'rgba(0,245,160,0.08)', border:'1px solid rgba(0,245,160,0.3)',
                borderRadius:6, color:C.green, fontSize:'0.82rem'
              }}>
                {purgeMsg}
              </div>
            )}

            {/* Logs table */}
            <div style={{
              backgroundColor:C.card, border:`1px solid ${C.border}`,
              borderRadius:8, overflow:'hidden'
            }}>
              {loadingLogs ? (
                <div style={{ textAlign:'center', padding:'2rem', color:C.muted }}>
                  <RefreshCw size={20} style={{ animation:'spin 0.9s linear infinite', margin:'0 auto' }} />
                </div>
              ) : logs.length === 0 ? (
                <EmptyState message="No audit log entries found." />
              ) : (
                <div style={{ overflowX:'auto' }}>
                  <table style={{ width:'100%', borderCollapse:'collapse' }}>
                    <thead>
                      <tr style={{ borderBottom:`1px solid ${C.border}` }}>
                        {['Timestamp','Feature','Event','Result','Status'].map(h => (
                          <th key={h} style={{
                            padding:'0.65rem 1rem', textAlign:'left',
                            fontSize:'0.72rem', fontWeight:700, color:C.muted,
                            textTransform:'uppercase', letterSpacing:'0.05em',
                            whiteSpace:'nowrap', backgroundColor:C.elevated
                          }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {logs.map((log, i) => (
                        <tr
                          key={log.id || i}
                          style={{
                            borderBottom:`1px solid ${C.border}`,
                            backgroundColor: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)'
                          }}
                        >
                          <td style={{ padding:'0.6rem 1rem', fontSize:'0.77rem', color:C.muted, fontFamily:'var(--font-mono)', whiteSpace:'nowrap' }}>
                            {log.timestamp ? new Date(log.timestamp).toLocaleString() : '—'}
                          </td>
                          <td style={{ padding:'0.6rem 1rem', fontSize:'0.82rem', color:C.text }}>
                            {log.feature_used || '—'}
                          </td>
                          <td style={{ padding:'0.6rem 1rem', fontSize:'0.78rem', color:C.muted, fontFamily:'var(--font-mono)' }}>
                            {log.event_category || '—'}
                          </td>
                          <td style={{ padding:'0.6rem 1rem', fontSize:'0.82rem', color:C.text, maxWidth:220, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                            {log.sanitized_result || '—'}
                          </td>
                          <td style={{ padding:'0.6rem 1rem' }}>
                            <StatusBadge status={log.status || 'info'} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Pagination */}
              {logsMeta.totalPages > 1 && (
                <div style={{
                  display:'flex', alignItems:'center', justifyContent:'space-between',
                  padding:'0.75rem 1rem', borderTop:`1px solid ${C.border}`,
                  fontSize:'0.8rem', color:C.muted
                }}>
                  <span>
                    Page {logsMeta.page} of {logsMeta.totalPages} · {logsMeta.total} total entries
                  </span>
                  <div style={{ display:'flex', gap:'0.4rem' }}>
                    <button
                      type="button"
                      disabled={logsPage <= 1}
                      onClick={() => fetchLogs(logsPage - 1)}
                      style={{
                        padding:'0.3rem 0.6rem', borderRadius:5,
                        border:`1px solid ${C.border}`, backgroundColor:C.elevated,
                        color: logsPage <= 1 ? C.border : C.muted,
                        cursor: logsPage <= 1 ? 'not-allowed' : 'pointer'
                      }}
                    >
                      <ChevronLeft size={14} />
                    </button>
                    <button
                      type="button"
                      disabled={logsPage >= logsMeta.totalPages}
                      onClick={() => fetchLogs(logsPage + 1)}
                      style={{
                        padding:'0.3rem 0.6rem', borderRadius:5,
                        border:`1px solid ${C.border}`, backgroundColor:C.elevated,
                        color: logsPage >= logsMeta.totalPages ? C.border : C.muted,
                        cursor: logsPage >= logsMeta.totalPages ? 'not-allowed' : 'pointer'
                      }}
                    >
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
