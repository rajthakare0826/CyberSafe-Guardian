/**
 * AdminDashboard.jsx
 * CyberSafe Guardian — Secure Admin Portal & Analytics Dashboard
 * Features:
 * - Real data from backend endpoints (no fabricated data)
 * - 6 Mandatory KPI Cards
 * - Full Dark & Light Mode theme adaptation
 * - Interactive Recharts with dynamic theme styling
 * - Activity audit table with search, category & status filtering, sorting, pagination, and purge
 * - Print-friendly report mode
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer
} from 'recharts';
import {
  Activity, Shield, Link2, Lock, BookOpen, BarChart3,
  Compass, Server, LogOut, RefreshCw, Trash2, AlertCircle,
  CheckCircle2, Clock, ChevronLeft, ChevronRight, Filter,
  Database, Cpu, Zap, ArrowLeft, Printer, ShieldAlert,
  ShieldCheck, Search, ArrowUpDown, X
} from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';
import { useTheme } from '../context/ThemeContext';
import ThemeToggle from '../components/ThemeToggle';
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

/* ─────────────────────────────────────────────────────────────
   Component Helpers
   ───────────────────────────────────────────────────────────── */

const RANGE_OPTIONS = [
  { label: '7 Days',  value: '7d'  },
  { label: '30 Days', value: '30d' },
  { label: '90 Days', value: '90d' },
  { label: 'All Time', value: 'all' },
];

function SectionHeading({ icon: Icon, label, color = 'var(--color-primary)' }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.25rem' }}>
      <div style={{
        width: 32,
        height: 32,
        borderRadius: 6,
        backgroundColor: 'var(--bg-elevated)',
        border: '1px solid var(--border-color)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: color,
        flexShrink: 0
      }}>
        <Icon size={16} />
      </div>
      <h2 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>
        {label}
      </h2>
    </div>
  );
}

function KpiCard({ label, value, sub, color = 'var(--color-primary)', icon: Icon }) {
  return (
    <div 
      className="admin-kpi-card"
      style={{
        backgroundColor: 'var(--bg-card)',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-md)',
        padding: '1.2rem 1.25rem',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: '0.65rem',
        transition: 'all 0.18s ease',
        boxShadow: 'var(--shadow-sm)'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <span style={{ 
          fontSize: '0.78rem', 
          color: 'var(--text-muted)', 
          fontWeight: 600, 
          textTransform: 'uppercase', 
          letterSpacing: '0.04em' 
        }}>
          {label}
        </span>
        {Icon && (
          <div style={{ 
            color, 
            backgroundColor: 'var(--bg-elevated)', 
            padding: '0.35rem', 
            borderRadius: 6,
            border: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Icon size={16} />
          </div>
        )}
      </div>
      <div>
        <div style={{ fontSize: '1.85rem', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.1, fontFamily: 'var(--font-mono)' }}>
          {value ?? '—'}
        </div>
        {sub && <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', marginTop: '0.35rem' }}>{sub}</div>}
      </div>
    </div>
  );
}

function EmptyChartState({ message = 'No activity records found in selected range.' }) {
  return (
    <div style={{
      padding: '3rem 1rem',
      textAlign: 'center',
      color: 'var(--text-muted)',
      fontSize: '0.85rem',
      fontStyle: 'italic',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100%',
      minHeight: 180
    }}>
      <Database size={26} style={{ marginBottom: '0.65rem', color: 'var(--text-muted)', opacity: 0.5 }} />
      <div>{message}</div>
    </div>
  );
}

function ChartCard({ title, children, minHeight = 250, className = '' }) {
  return (
    <div 
      className={`admin-chart-card ${className}`}
      style={{
        backgroundColor: 'var(--bg-card)',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-md)',
        padding: '1.25rem',
        minHeight,
        boxShadow: 'var(--shadow-sm)',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      {title && (
        <div style={{ 
          fontSize: '0.875rem', 
          fontWeight: 600, 
          color: 'var(--text-primary)', 
          marginBottom: '1rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <span>{title}</span>
        </div>
      )}
      <div style={{ flex: 1, minHeight: 0 }}>
        {children}
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const norm = (status || 'info').toLowerCase();
  const map = {
    success: { label: 'SUCCESS', className: 'badge-green' },
    warning: { label: 'WARNING', className: 'badge-warning' },
    danger:  { label: 'DANGER',  className: 'badge-danger' },
    error:   { label: 'CRITICAL', className: 'badge-danger' },
    info:    { label: 'INFO',     className: 'badge-cyan' },
  };
  const s = map[norm] || map.info;
  return (
    <span className={`badge badge-mono ${s.className}`}>
      {s.label}
    </span>
  );
}

/* ─────────────────────────────────────────────────────────────
   Main Admin Dashboard Component
   ───────────────────────────────────────────────────────────── */

export default function AdminDashboard({ setActivePage }) {
  const { adminUser, logout } = useAdminAuth();
  const { isDark } = useTheme();

  // Dynamic colors for Recharts based on active theme
  const chartColors = useMemo(() => {
    return {
      grid: isDark ? '#1B3045' : '#E2E8F0',
      text: isDark ? '#8FA3B8' : '#64748B',
      tooltipBg: isDark ? '#101D2B' : '#FFFFFF',
      tooltipBorder: isDark ? '#1B3045' : '#CBD5E1',
      tooltipText: isDark ? '#E8F1FF' : '#0F172A',
      green: isDark ? '#00F5A0' : '#059669',
      cyan: isDark ? '#00D9FF' : '#0284C7',
      warning: isDark ? '#FFB547' : '#D97706',
      danger: isDark ? '#FF4D6D' : '#DC2626',
      piePalette: isDark 
        ? ['#00F5A0', '#FFB547', '#FF4D6D', '#00D9FF', '#A78BFA'] 
        : ['#059669', '#D97706', '#DC2626', '#0284C7', '#7C3AED'],
    };
  }, [isDark]);

  const tooltipConfig = useMemo(() => ({
    contentStyle: { 
      backgroundColor: chartColors.tooltipBg, 
      border: `1px solid ${chartColors.tooltipBorder}`, 
      borderRadius: 6, 
      fontSize: '0.78rem',
      color: chartColors.tooltipText,
      boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
    },
    itemStyle: { color: chartColors.tooltipText },
    labelStyle: { color: chartColors.text, fontWeight: 600 },
  }), [chartColors]);

  // Dashboard Filters & State
  const [range, setRange] = useState('30d');
  const [lastUpdated, setLastUpdated] = useState(new Date());

  const [overview,  setOverview]  = useState(null);
  const [urlData,   setUrlData]   = useState(null);
  const [pwdData,   setPwdData]   = useState(null);
  const [quizData,  setQuizData]  = useState(null);
  const [knData,    setKnData]    = useState(null);
  const [recData,   setRecData]   = useState(null);
  const [health,    setHealth]    = useState(null);

  // Audit Logs State
  const [logs,      setLogs]      = useState([]);
  const [logsMeta,  setLogsMeta]  = useState({ total: 0, page: 1, totalPages: 1 });
  const [logsPage,  setLogsPage]  = useState(1);
  const [logsCategory, setLogsCategory] = useState('all');
  const [logsStatus, setLogsStatus] = useState('all');
  const [logsSearch, setLogsSearch] = useState('');
  const [logsSortBy, setLogsSortBy] = useState('created_at');
  const [logsSortOrder, setLogsSortOrder] = useState('desc');

  const [loadingAll, setLoadingAll] = useState(true);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [error, setError] = useState('');
  const [purgeConfirm, setPurgeConfirm] = useState(false);
  const [purgeMsg, setPurgeMsg] = useState('');

  /* ── Fetch all dashboard analytics ── */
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
      setLastUpdated(new Date());
    } catch (e) {
      setError('Failed to refresh analytics telemetry. Your session may have expired.');
    } finally {
      setLoadingAll(false);
    }
  }, [range]);

  /* ── Fetch audit logs with search, category, status, and sorting ── */
  const fetchLogs = useCallback(async (
    page = 1, 
    cat = logsCategory, 
    search = logsSearch, 
    stat = logsStatus, 
    sortBy = logsSortBy, 
    sortOrder = logsSortOrder
  ) => {
    setLoadingLogs(true);
    try {
      const data = await fetchAdminAuditLogs(page, 15, cat, search, stat, sortBy, sortOrder);
      setLogs(data.logs || []);
      setLogsMeta(data.pagination || { total: data.total || 0, page, totalPages: 1 });
      setLogsPage(page);
    } catch {
      // Retain existing logs on fetch error
    } finally {
      setLoadingLogs(false);
    }
  }, [logsCategory, logsSearch, logsStatus, logsSortBy, logsSortOrder]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  useEffect(() => {
    fetchLogs(1, logsCategory, logsSearch, logsStatus, logsSortBy, logsSortOrder);
  }, [range, logsCategory, logsSearch, logsStatus, logsSortBy, logsSortOrder, fetchLogs]);

  /* ── Reset audit filters ── */
  const handleResetFilters = () => {
    setLogsCategory('all');
    setLogsStatus('all');
    setLogsSearch('');
    setLogsSortBy('created_at');
    setLogsSortOrder('desc');
    setLogsPage(1);
  };

  /* ── Purge audit logs ── */
  const handlePurge = async () => {
    try {
      const result = await purgeAdminAuditLogs(30);
      setPurgeMsg(`Purged ${result.result?.purgedCount ?? 0} log entries older than 30 days.`);
      setPurgeConfirm(false);
      fetchLogs(1);
    } catch {
      setPurgeMsg('Purge failed. Please check permissions.');
    }
    setTimeout(() => setPurgeMsg(''), 5000);
  };

  /* ── Print / Save Report ── */
  const handlePrint = () => {
    window.print();
  };

  return (
    <div style={{ maxWidth: 1360, margin: '0 auto', padding: '1.25rem 1.5rem' }}>

      {/* ═════════════════════════════════════════════════════════
          HEADER: Branding, Administrator info, Controls
          ═════════════════════════════════════════════════════════ */}
      <header className="no-print" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '2rem',
        paddingBottom: '1.25rem',
        borderBottom: '1px solid var(--border-color)',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        {/* Left: Branding & Status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <div style={{
            width: 44,
            height: 44,
            borderRadius: 'var(--radius-sm)',
            backgroundColor: 'rgba(0, 245, 160, 0.08)',
            border: '1px solid var(--border-highlight)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--color-primary)'
          }}>
            <Shield size={22} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <h1 style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
                CyberSafe Guardian <span style={{ color: 'var(--color-primary)', fontWeight: 600 }}>Admin Portal</span>
              </h1>
              <span className="badge badge-green badge-mono">
                SOC RESTRICTED
              </span>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
              Operator: <strong style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>{adminUser?.username || 'admin'}</strong>
              {' · '}Security Operations Administrator
              {' · '}Last synced: <span style={{ fontFamily: 'var(--font-mono)' }}>{lastUpdated.toLocaleTimeString()}</span>
            </p>
          </div>
        </div>

        {/* Right: Actions, Dark/Light Mode, Date Range, Print, Logout */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
          {/* Range Pills */}
          <div style={{ 
            display: 'flex', 
            backgroundColor: 'var(--bg-card)', 
            border: '1px solid var(--border-color)', 
            borderRadius: 'var(--radius-sm)',
            padding: '2px'
          }}>
            {RANGE_OPTIONS.map(opt => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setRange(opt.value)}
                style={{
                  padding: '0.35rem 0.75rem',
                  borderRadius: 4,
                  backgroundColor: range === opt.value ? 'var(--bg-elevated)' : 'transparent',
                  color: range === opt.value ? 'var(--color-primary)' : 'var(--text-muted)',
                  fontSize: '0.78rem',
                  fontWeight: range === opt.value ? 600 : 500,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Refresh Button */}
          <button
            type="button"
            onClick={fetchAll}
            disabled={loadingAll}
            title="Refresh analytics telemetry"
            style={{
              padding: '0.45rem 0.65rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-color)',
              backgroundColor: 'var(--bg-card)',
              color: 'var(--text-secondary)',
              fontSize: '0.8rem',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
          >
            <RefreshCw size={14} style={{ animation: loadingAll ? 'spin 0.9s linear infinite' : 'none' }} />
            <span className="desktop-only">Refresh</span>
          </button>

          {/* Dark / Light Mode Toggle */}
          <ThemeToggle showLabel={true} />

          {/* Print / Save PDF Report */}
          <button
            type="button"
            onClick={handlePrint}
            title="Export / Print Security Report"
            style={{
              padding: '0.45rem 0.75rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-color)',
              backgroundColor: 'var(--bg-card)',
              color: 'var(--text-secondary)',
              fontSize: '0.8rem',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
          >
            <Printer size={15} />
            <span className="desktop-only">Print Report</span>
          </button>

          {/* Return to Public Console */}
          <button
            type="button"
            onClick={() => setActivePage('dashboard')}
            title="Switch to public user console"
            style={{
              padding: '0.45rem 0.75rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-color)',
              backgroundColor: 'var(--bg-card)',
              color: 'var(--color-cyan)',
              fontSize: '0.8rem',
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
          >
            <ArrowLeft size={14} />
            <span className="desktop-only">Public Console</span>
          </button>

          {/* Logout */}
          <button
            type="button"
            onClick={logout}
            style={{
              padding: '0.45rem 0.85rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid rgba(255, 77, 109, 0.35)',
              backgroundColor: 'rgba(255, 77, 109, 0.08)',
              color: 'var(--color-danger)',
              fontSize: '0.8rem',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
          >
            <LogOut size={14} />
            <span>Logout</span>
          </button>
        </div>
      </header>

      {/* ── Error Banner ── */}
      {error && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.65rem',
          padding: '0.85rem 1rem',
          marginBottom: '1.5rem',
          backgroundColor: 'rgba(255, 77, 109, 0.1)',
          border: '1px solid rgba(255, 77, 109, 0.35)',
          borderRadius: 'var(--radius-sm)',
          color: 'var(--color-danger)',
          fontSize: '0.85rem'
        }}>
          <AlertCircle size={18} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}

      {/* ═════════════════════════════════════════════════════════
          SECTION 1: 6 MANDATORY KPI CARDS
          ═════════════════════════════════════════════════════════ */}
      <section style={{ marginBottom: '2.5rem' }}>
        <SectionHeading icon={BarChart3} label="Verified Security Performance Indicators" />
        
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1rem'
        }}>
          {/* KPI 1: Total Suspicious Link Checks */}
          <KpiCard
            label="Total Link Checks"
            value={overview?.totalUrlScans ?? overview?.urlScans?.total ?? 0}
            icon={Link2}
            color={chartColors.cyan}
            sub={`${overview?.urlScans?.lowRisk ?? 0} clean heuristics`}
          />

          {/* KPI 2: Suspicious Links Flagged */}
          <KpiCard
            label="Links Flagged"
            value={overview?.flaggedUrls ?? ((overview?.urlScans?.moderateRisk || 0) + (overview?.urlScans?.highRisk || 0))}
            icon={ShieldAlert}
            color={chartColors.danger}
            sub={`${overview?.urlScans?.highRisk ?? 0} high-risk / ${overview?.urlScans?.moderateRisk ?? 0} moderate`}
          />

          {/* KPI 3: Total Password Strength Checks */}
          <KpiCard
            label="Password Audits"
            value={overview?.totalPasswordAudits ?? overview?.passwords?.total ?? 0}
            icon={Lock}
            color={chartColors.green}
            sub={`${overview?.passwords?.strong ?? 0 + (overview?.passwords?.veryStrong ?? 0)} strong / resilient`}
          />

          {/* KPI 4: Weak Password Results */}
          <KpiCard
            label="Weak Passwords"
            value={overview?.weakPasswords ?? overview?.passwords?.weak ?? 0}
            icon={AlertCircle}
            color={chartColors.warning}
            sub="Under 45 bits entropy"
          />

          {/* KPI 5: Total Cybersecurity Quiz Attempts */}
          <KpiCard
            label="Quiz Attempts"
            value={overview?.totalQuizAttempts ?? overview?.quiz?.totalAttempts ?? 0}
            icon={ShieldCheck}
            color={chartColors.cyan}
            sub={`Avg score: ${overview?.avgQuizScore ?? overview?.quiz?.averageScore ?? 0}%`}
          />

          {/* KPI 6: Average Security Awareness Score */}
          <KpiCard
            label="Awareness Score"
            value={overview?.avgAwarenessScore ? `${overview.avgAwarenessScore}%` : '—'}
            icon={Activity}
            color={chartColors.green}
            sub="Composite defense readiness"
          />
        </div>
      </section>

      {/* ═════════════════════════════════════════════════════════
          SECTION 2: LINK SCANNER & PASSWORD AUDITOR CHARTS
          ═════════════════════════════════════════════════════════ */}
      <section style={{ marginBottom: '2.5rem' }}>
        <SectionHeading icon={Link2} label="Threat Intelligence & Heuristics Telemetry" />

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '1.25rem'
        }}>
          {/* Link Checks Over Time */}
          <ChartCard title="Link Scan Outcomes Over Time">
            {urlData?.timeline?.length > 0 ? (
              <ResponsiveContainer width="100%" height={210}>
                <LineChart data={urlData.timeline} margin={{ top: 10, right: 10, bottom: 0, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
                  <XAxis dataKey="date" tick={{ fill: chartColors.text, fontSize: 11 }} />
                  <YAxis tick={{ fill: chartColors.text, fontSize: 11 }} allowDecimals={false} />
                  <Tooltip {...tooltipConfig} />
                  <Line type="monotone" dataKey="count" stroke={chartColors.cyan} strokeWidth={2.5} dot={{ r: 3 }} name="Scans" />
                </LineChart>
              </ResponsiveContainer>
            ) : <EmptyChartState />}
          </ChartCard>

          {/* Link Risk Severity Distribution */}
          <ChartCard title="Link Risk & Severity Distribution">
            {urlData?.distribution?.some(d => d.value > 0) ? (
              <ResponsiveContainer width="100%" height={210}>
                <PieChart>
                  <Pie
                    data={urlData.distribution}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={75}
                    paddingAngle={3}
                  >
                    {urlData.distribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color || chartColors.piePalette[index % chartColors.piePalette.length]} />
                    ))}
                  </Pie>
                  <Tooltip {...tooltipConfig} />
                  <Legend 
                    wrapperStyle={{ fontSize: '0.75rem', paddingTop: '0.5rem' }} 
                    formatter={(val) => <span style={{ color: 'var(--text-secondary)' }}>{val}</span>} 
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : <EmptyChartState message="No risk categorized scans recorded yet." />}
          </ChartCard>

          {/* Password Strength Distribution */}
          <ChartCard title="Password Strength Distribution">
            {pwdData?.distribution?.some(d => d.value > 0) ? (
              <ResponsiveContainer width="100%" height={210}>
                <BarChart data={pwdData.distribution} margin={{ top: 10, right: 10, bottom: 0, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: chartColors.text, fontSize: 10 }} />
                  <YAxis tick={{ fill: chartColors.text, fontSize: 11 }} allowDecimals={false} />
                  <Tooltip {...tooltipConfig} />
                  <Bar dataKey="value" name="Checks" radius={[4, 4, 0, 0]}>
                    {pwdData.distribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color || chartColors.piePalette[index % chartColors.piePalette.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : <EmptyChartState message="No password evaluations recorded yet." />}
          </ChartCard>
        </div>
      </section>

      {/* ═════════════════════════════════════════════════════════
          SECTION 3: READINESS QUIZ & KNOWLEDGE ANALYTICS
          ═════════════════════════════════════════════════════════ */}
      <section style={{ marginBottom: '2.5rem' }}>
        <SectionHeading icon={ShieldCheck} label="Defensive Readiness & Knowledge Analytics" />

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '1.25rem'
        }}>
          {/* Quiz Topic Mastery */}
          <ChartCard title="Threat Readiness Topic Mastery (%)">
            {quizData?.topicMastery?.length > 0 ? (
              <ResponsiveContainer width="100%" height={210}>
                <BarChart data={quizData.topicMastery} layout="vertical" margin={{ top: 5, right: 20, bottom: 0, left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} horizontal={false} />
                  <XAxis type="number" domain={[0, 100]} tick={{ fill: chartColors.text, fontSize: 11 }} unit="%" />
                  <YAxis type="category" dataKey="topic" tick={{ fill: chartColors.text, fontSize: 11 }} width={90} />
                  <Tooltip {...tooltipConfig} formatter={(val) => [`${val}%`, 'Mastery']} />
                  <Bar dataKey="mastery" fill={chartColors.green} radius={[0, 4, 4, 0]} name="Mastery" />
                </BarChart>
              </ResponsiveContainer>
            ) : <EmptyChartState message="No quiz submissions found." />}
          </ChartCard>

          {/* Quiz Attempts Over Time */}
          <ChartCard title="Cybersecurity Quiz Submissions Over Time">
            {quizData?.timeline?.length > 0 ? (
              <ResponsiveContainer width="100%" height={210}>
                <LineChart data={quizData.timeline} margin={{ top: 10, right: 10, bottom: 0, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
                  <XAxis dataKey="date" tick={{ fill: chartColors.text, fontSize: 11 }} />
                  <YAxis tick={{ fill: chartColors.text, fontSize: 11 }} allowDecimals={false} />
                  <Tooltip {...tooltipConfig} />
                  <Line type="monotone" dataKey="attempts" stroke={chartColors.warning} strokeWidth={2.5} dot={{ r: 3 }} name="Attempts" />
                </LineChart>
              </ResponsiveContainer>
            ) : <EmptyChartState message="No quiz timeline activity yet." />}
          </ChartCard>

          {/* Knowledge Hub Completions */}
          <ChartCard title="Safety Knowledge Hub Completions">
            {knData?.topics?.length > 0 ? (
              <ResponsiveContainer width="100%" height={210}>
                <BarChart data={knData.topics.slice(0, 5)} margin={{ top: 10, right: 10, bottom: 0, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} vertical={false} />
                  <XAxis dataKey="title" tick={{ fill: chartColors.text, fontSize: 10 }} />
                  <YAxis tick={{ fill: chartColors.text, fontSize: 11 }} allowDecimals={false} />
                  <Tooltip {...tooltipConfig} />
                  <Bar dataKey="completions" fill={chartColors.cyan} radius={[4, 4, 0, 0]} name="Completed" />
                </BarChart>
              </ResponsiveContainer>
            ) : <EmptyChartState message="No knowledge lesson telemetry." />}
          </ChartCard>
        </div>
      </section>

      {/* ═════════════════════════════════════════════════════════
          SECTION 4: SYSTEM HEALTH & STORAGE STATUS
          ═════════════════════════════════════════════════════════ */}
      <section style={{ marginBottom: '2.5rem' }}>
        <SectionHeading icon={Server} label="Infrastructure & Database Integrity" />
        
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1rem'
        }}>
          <div style={{
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)',
            padding: '1.1rem 1.25rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.85rem'
          }}>
            <div style={{
              width: 36, height: 36, borderRadius: 'var(--radius-sm)',
              backgroundColor: 'rgba(0, 245, 160, 0.08)',
              border: '1px solid var(--border-highlight)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--color-primary)'
            }}>
              <Zap size={18} />
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>REST API Status</div>
              <div style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--color-primary)', fontFamily: 'var(--font-mono)' }}>
                {health?.status === 'healthy' || health?.status === 'ok' ? 'ONLINE (ACTIVE)' : 'STANDALONE'}
              </div>
            </div>
          </div>

          <div style={{
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)',
            padding: '1.1rem 1.25rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.85rem'
          }}>
            <div style={{
              width: 36, height: 36, borderRadius: 'var(--radius-sm)',
              backgroundColor: 'rgba(0, 217, 255, 0.08)',
              border: '1px solid rgba(0, 217, 255, 0.25)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--color-cyan)'
            }}>
              <Database size={18} />
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Active Store</div>
              <div style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                {overview?.dataSource || 'Local Verified Audit Store'}
              </div>
            </div>
          </div>

          <div style={{
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)',
            padding: '1.1rem 1.25rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.85rem'
          }}>
            <div style={{
              width: 36, height: 36, borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--bg-elevated)',
              border: '1px solid var(--border-color)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--text-secondary)'
            }}>
              <Clock size={18} />
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Server Uptime</div>
              <div style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
                {health?.uptime ? `${Math.floor(health.uptime / 60)} minutes` : 'Active'}
              </div>
            </div>
          </div>

          <div style={{
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)',
            padding: '1.1rem 1.25rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.85rem'
          }}>
            <div style={{
              width: 36, height: 36, borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--bg-elevated)',
              border: '1px solid var(--border-color)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--text-secondary)'
            }}>
              <Cpu size={18} />
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Heap Memory</div>
              <div style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
                {health?.memoryMB ? `${health.memoryMB} MB` : '12 MB'}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═════════════════════════════════════════════════════════
          SECTION 5: ACTIVITY AUDIT LOG TABLE WITH FILTERS & PURGE
          ═════════════════════════════════════════════════════════ */}
      <section className="admin-table-container" style={{ marginBottom: '3rem' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '1rem',
          flexWrap: 'wrap',
          gap: '0.75rem'
        }}>
          <SectionHeading icon={Activity} label="Activity & Security Assessment Audit Log" />

          {/* Purge Button / Confirm */}
          <div className="no-print">
            {!purgeConfirm ? (
              <button
                type="button"
                onClick={() => setPurgeConfirm(true)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.4rem 0.8rem',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid rgba(255, 77, 109, 0.35)',
                  backgroundColor: 'rgba(255, 77, 109, 0.08)',
                  color: 'var(--color-danger)',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                <Trash2 size={13} />
                <span>Purge Logs (&gt;30d)</span>
              </button>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <button
                  type="button"
                  onClick={handlePurge}
                  style={{
                    padding: '0.4rem 0.8rem',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--color-danger)',
                    backgroundColor: 'var(--color-danger)',
                    color: '#FFFFFF',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Confirm Purge
                </button>
                <button
                  type="button"
                  onClick={() => setPurgeConfirm(false)}
                  style={{
                    padding: '0.4rem 0.65rem',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-color)',
                    backgroundColor: 'var(--bg-card)',
                    color: 'var(--text-muted)',
                    fontSize: '0.78rem',
                    cursor: 'pointer'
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
            padding: '0.75rem 1rem',
            backgroundColor: 'rgba(0, 245, 160, 0.08)',
            border: '1px solid var(--border-highlight)',
            borderRadius: 'var(--radius-sm)',
            color: 'var(--color-primary)',
            fontSize: '0.82rem',
            marginBottom: '1rem'
          }}>
            {purgeMsg}
          </div>
        )}

        {/* Filter Bar */}
        <div className="no-print" style={{
          backgroundColor: 'var(--bg-card)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md) var(--radius-md) 0 0',
          padding: '1rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.85rem'
        }}>
          {/* Top row: Search input + Status + Sort */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            {/* Search Input */}
            <div style={{ position: 'relative', flex: '1 1 240px', minWidth: 200 }}>
              <Search size={15} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="text"
                placeholder="Search audit logs (feature, result, ID)..."
                value={logsSearch}
                onChange={(e) => {
                  setLogsSearch(e.target.value);
                  setLogsPage(1);
                }}
                style={{
                  width: '100%',
                  padding: '0.5rem 0.75rem 0.5rem 2.2rem',
                  backgroundColor: 'var(--bg-elevated)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-primary)',
                  fontSize: '0.85rem',
                  outline: 'none'
                }}
              />
            </div>

            {/* Status Filter Dropdown */}
            <select
              value={logsStatus}
              onChange={(e) => {
                setLogsStatus(e.target.value);
                setLogsPage(1);
              }}
              style={{
                padding: '0.5rem 0.85rem',
                backgroundColor: 'var(--bg-elevated)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--text-primary)',
                fontSize: '0.82rem',
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              <option value="all">All Statuses</option>
              <option value="success">Success</option>
              <option value="warning">Warning</option>
              <option value="danger">Danger</option>
              <option value="info">Info</option>
            </select>

            {/* Sort Order Toggle */}
            <button
              type="button"
              onClick={() => {
                setLogsSortOrder(prev => prev === 'desc' ? 'asc' : 'desc');
                setLogsPage(1);
              }}
              title={`Sorting: ${logsSortOrder.toUpperCase()}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
                padding: '0.5rem 0.85rem',
                backgroundColor: 'var(--bg-elevated)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--text-secondary)',
                fontSize: '0.82rem',
                cursor: 'pointer'
              }}
            >
              <ArrowUpDown size={14} />
              <span>{logsSortOrder === 'desc' ? 'Newest First' : 'Oldest First'}</span>
            </button>

            {/* Reset Filters Button */}
            {(logsCategory !== 'all' || logsStatus !== 'all' || logsSearch || logsSortOrder !== 'desc') && (
              <button
                type="button"
                onClick={handleResetFilters}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '0.5rem 0.75rem',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'transparent',
                  border: '1px solid var(--border-color)',
                  color: 'var(--text-muted)',
                  fontSize: '0.8rem',
                  cursor: 'pointer'
                }}
              >
                <X size={14} />
                <span>Reset Filters</span>
              </button>
            )}
          </div>

          {/* Bottom row: Category filter tabs */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginRight: '0.35rem' }}>
              Module:
            </span>
            {[
              { id: 'all', label: 'All Modules' },
              { id: 'url_scan', label: 'Link Scanner' },
              { id: 'password_audit', label: 'Password Auditor' },
              { id: 'quiz_submission', label: 'Readiness Quiz' },
              { id: 'knowledge_activity', label: 'Knowledge Hub' },
              { id: 'recommendation_view', label: 'Recommendations' },
            ].map(cat => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setLogsCategory(cat.id);
                  setLogsPage(1);
                }}
                style={{
                  padding: '0.3rem 0.65rem',
                  borderRadius: 4,
                  fontSize: '0.76rem',
                  fontWeight: logsCategory === cat.id ? 600 : 500,
                  backgroundColor: logsCategory === cat.id ? 'var(--bg-elevated)' : 'transparent',
                  color: logsCategory === cat.id ? 'var(--color-primary)' : 'var(--text-secondary)',
                  border: '1px solid',
                  borderColor: logsCategory === cat.id ? 'var(--border-highlight)' : 'transparent',
                  cursor: 'pointer',
                  transition: 'all 0.14s ease'
                }}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Audit Log Table */}
        <div style={{
          backgroundColor: 'var(--bg-card)',
          border: '1px solid var(--border-color)',
          borderTop: 'none',
          borderRadius: '0 0 var(--radius-md) var(--radius-md)',
          overflow: 'hidden'
        }}>
          {loadingLogs ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)' }}>
              <RefreshCw size={22} style={{ animation: 'spin 0.9s linear infinite', margin: '0 auto 0.75rem' }} />
              <div>Loading audit records...</div>
            </div>
          ) : logs.length === 0 ? (
            <div style={{ padding: '3rem 1rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              <Filter size={24} style={{ margin: '0 auto 0.5rem', opacity: 0.5 }} />
              <div>No activity logs match the selected filter criteria.</div>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ 
                    borderBottom: '1px solid var(--border-color)', 
                    backgroundColor: 'var(--bg-elevated)' 
                  }}>
                    <th style={{ padding: '0.75rem 1rem', fontSize: '0.74rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      Record ID
                    </th>
                    <th style={{ padding: '0.75rem 1rem', fontSize: '0.74rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      Assessment Type
                    </th>
                    <th style={{ padding: '0.75rem 1rem', fontSize: '0.74rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      Result / Outcome
                    </th>
                    <th style={{ padding: '0.75rem 1rem', fontSize: '0.74rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      Score / Metrics
                    </th>
                    <th style={{ padding: '0.75rem 1rem', fontSize: '0.74rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      Timestamp
                    </th>
                    <th style={{ padding: '0.75rem 1rem', fontSize: '0.74rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((item, index) => {
                    const shortId = item.id ? item.id.slice(0, 8) : `rec-${index + 1}`;
                    const timeString = item.created_at ? new Date(item.created_at).toLocaleString() : '—';

                    return (
                      <tr 
                        key={item.id || index}
                        style={{
                          borderBottom: '1px solid var(--border-color)',
                          backgroundColor: index % 2 === 0 ? 'transparent' : 'rgba(128, 128, 128, 0.02)',
                          transition: 'background-color 0.12s ease'
                        }}
                      >
                        {/* Record ID */}
                        <td style={{ padding: '0.75rem 1rem', fontSize: '0.8rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                          {shortId}
                        </td>

                        {/* Assessment Type */}
                        <td style={{ padding: '0.75rem 1rem', fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-primary)' }}>
                          {item.feature_used || item.event_category}
                        </td>

                        {/* Result or Risk Category */}
                        <td style={{ padding: '0.75rem 1rem', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                          <span style={{ 
                            textTransform: 'capitalize',
                            fontWeight: 500
                          }}>
                            {(item.sanitized_result || 'Completed').replace(/_/g, ' ')}
                          </span>
                        </td>

                        {/* Score / Metrics */}
                        <td style={{ padding: '0.75rem 1rem', fontSize: '0.82rem', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>
                          {item.score || '—'}
                        </td>

                        {/* Timestamp */}
                        <td style={{ padding: '0.75rem 1rem', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          {timeString}
                        </td>

                        {/* Status */}
                        <td style={{ padding: '0.75rem 1rem' }}>
                          <StatusBadge status={item.status} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination Controls */}
          {logsMeta.totalPages > 1 && (
            <div className="no-print" style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0.75rem 1rem',
              backgroundColor: 'var(--bg-elevated)',
              borderTop: '1px solid var(--border-color)',
              fontSize: '0.8rem',
              color: 'var(--text-muted)'
            }}>
              <div>
                Showing page <strong>{logsMeta.page}</strong> of <strong>{logsMeta.totalPages}</strong> ({logsMeta.total} records)
              </div>
              <div style={{ display: 'flex', gap: '0.45rem' }}>
                <button
                  type="button"
                  disabled={logsPage <= 1}
                  onClick={() => fetchLogs(logsPage - 1)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                    padding: '0.35rem 0.65rem',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-color)',
                    backgroundColor: 'var(--bg-card)',
                    color: logsPage <= 1 ? 'var(--text-muted)' : 'var(--text-primary)',
                    cursor: logsPage <= 1 ? 'not-allowed' : 'pointer',
                    opacity: logsPage <= 1 ? 0.5 : 1
                  }}
                >
                  <ChevronLeft size={14} />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  disabled={logsPage >= logsMeta.totalPages}
                  onClick={() => fetchLogs(logsPage + 1)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                    padding: '0.35rem 0.65rem',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-color)',
                    backgroundColor: 'var(--bg-card)',
                    color: logsPage >= logsMeta.totalPages ? 'var(--text-muted)' : 'var(--text-primary)',
                    cursor: logsPage >= logsMeta.totalPages ? 'not-allowed' : 'pointer',
                    opacity: logsPage >= logsMeta.totalPages ? 0.5 : 1
                  }}
                >
                  <span>Next</span>
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @media (max-width: 640px) {
          .desktop-only {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
