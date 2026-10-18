import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  ShieldCheck, 
  BarChart3, 
  CheckCircle2, 
  HelpCircle, 
  Info, 
  Calendar, 
  ArrowRight,
  Compass,
  RefreshCw,
  Database
} from 'lucide-react';
import { fetchQuizHistory } from '../services/api';

export default function AwarenessScore({ setActivePage }) {
  const [history, setHistory] = useState([]);
  const [completedModules, setCompletedModules] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        const hist = await fetchQuizHistory();
        setHistory(hist);
        const mods = JSON.parse(localStorage.getItem('cybersafe_completed_modules') || '{}');
        setCompletedModules(mods);
      } catch (e) {
        console.error('Failed to load awareness metrics:', e);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  const latestQuiz = history.length > 0 ? history[0] : null;
  const completedCount = Object.values(completedModules).filter(Boolean).length;
  const totalBriefings = 8;
  const doctrinePercentage = Math.round((completedCount / totalBriefings) * 100);

  // Transparent educational formula:
  // Composite = (Quiz Score % * 0.60) + (Knowledge Hub % * 0.40)
  const quizFactor = latestQuiz ? latestQuiz.percentage : 0;
  const compositeScore = latestQuiz 
    ? Math.round((quizFactor * 0.60) + (doctrinePercentage * 0.40))
    : Math.round(doctrinePercentage * 0.40);

  const getTierDetails = (score) => {
    if (score >= 80) {
      return { label: 'Defense Ready (Level 3)', badgeClass: 'badge-green', color: 'var(--color-primary)' };
    }
    if (score >= 50) {
      return { label: 'Moderate Readiness (Level 2)', badgeClass: 'badge-warning', color: 'var(--color-warning)' };
    }
    return { label: 'Hardening Required (Level 1)', badgeClass: 'badge-danger', color: 'var(--color-danger)' };
  };

  const tier = getTierDetails(compositeScore);

  return (
    <div className="container">
      {/* Module Header */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.45rem',
          padding: '0.2rem 0.6rem',
          backgroundColor: 'rgba(0, 217, 255, 0.08)',
          border: '1px solid rgba(0, 217, 255, 0.25)',
          borderRadius: 'var(--radius-sm)',
          fontSize: '0.75rem',
          fontWeight: 500,
          color: 'var(--color-cyan)',
          marginBottom: '0.65rem'
        }}>
          <Activity size={13} />
          <span>Awareness Telemetry</span>
        </div>
        <h1 style={{ fontSize: '1.875rem', fontWeight: 600, marginBottom: '0.4rem', letterSpacing: '-0.02em' }}>
          Awareness Score Dashboard
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', maxWidth: '780px', lineHeight: 1.6 }}>
          Consolidated cybersecurity readiness index computed from verifiable application records, assessment evaluations, and defensive doctrine completion.
        </p>
      </div>

      {/* Transparent Methodology Alert */}
      <div style={{
        padding: '0.85rem 1.25rem',
        backgroundColor: 'rgba(0, 217, 255, 0.05)',
        border: '1px solid rgba(0, 217, 255, 0.25)',
        borderRadius: 'var(--radius-md)',
        marginBottom: '1.5rem',
        display: 'flex',
        alignItems: 'flex-start',
        gap: '0.75rem',
        fontSize: '0.85rem',
        color: 'var(--text-primary)'
      }}>
        <Info size={18} color="var(--color-cyan)" style={{ flexShrink: 0, marginTop: '2px' }} />
        <div>
          <strong style={{ color: 'var(--color-cyan)' }}>Educational Metric Methodology:</strong> Composite Awareness Index = (Latest Assessment Score × 60%) + (Knowledge Hub Progress × 40%). This score measures educational comprehension and security hygiene awareness; it is not a commercial penetration guarantee.
        </div>
      </div>

      {/* Main Composite Score Card */}
      <div className="card" style={{ marginBottom: '2rem', borderLeft: `4px solid ${tier.color}` }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '1.5rem',
          alignItems: 'center'
        }}>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>
              Overall Composite Awareness Score
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.75rem', marginTop: '0.35rem' }}>
              <span style={{ fontSize: '3.25rem', fontWeight: 700, fontFamily: 'var(--font-mono)', color: tier.color, lineHeight: 1 }}>
                {compositeScore}
              </span>
              <span style={{ fontSize: '1.25rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
                / 100
              </span>
            </div>
            <div style={{ marginTop: '0.5rem' }}>
              <span className={`badge ${tier.badgeClass}`}>
                {tier.label}
              </span>
            </div>
          </div>

          {/* Sub-component meters */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.825rem', marginBottom: '0.3rem' }}>
                <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>Assessment Score (Weight: 60%)</span>
                <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-cyan)' }}>{latestQuiz ? `${latestQuiz.percentage}%` : 'Not Taken'}</span>
              </div>
              <div style={{ width: '100%', height: '6px', backgroundColor: 'var(--bg-secondary)', borderRadius: '3px', overflow: 'hidden' }}>
                <div style={{ width: `${quizFactor}%`, height: '100%', backgroundColor: 'var(--color-cyan)' }} />
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.825rem', marginBottom: '0.3rem' }}>
                <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>Doctrine Briefings (Weight: 40%)</span>
                <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-primary)' }}>{doctrinePercentage}% ({completedCount}/{totalBriefings})</span>
              </div>
              <div style={{ width: '100%', height: '6px', backgroundColor: 'var(--bg-secondary)', borderRadius: '3px', overflow: 'hidden' }}>
                <div style={{ width: `${doctrinePercentage}%`, height: '100%', backgroundColor: 'var(--color-primary)' }} />
              </div>
            </div>
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <button
              className="btn btn-primary"
              style={{ fontSize: '0.85rem' }}
              onClick={() => setActivePage('quiz')}
            >
              <ShieldCheck size={16} />
              <span>{latestQuiz ? 'Retake Readiness Quiz' : 'Take Initial Assessment'}</span>
            </button>
            <button
              className="btn btn-secondary"
              style={{ fontSize: '0.85rem' }}
              onClick={() => setActivePage('recommendations')}
            >
              <Compass size={16} />
              <span>Review Adaptive Guidance</span>
            </button>
          </div>
        </div>
      </div>

      {/* Historical Attempts Table */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '1rem',
          borderBottom: '1px solid var(--border-color)',
          paddingBottom: '0.75rem'
        }}>
          <h3 style={{
            fontSize: '1rem',
            fontWeight: 600,
            fontFamily: 'var(--font-mono)',
            color: 'var(--text-primary)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            <Calendar size={16} color="var(--color-cyan)" />
            Historical Assessment Submissions ({history.length})
          </h3>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
            CHRONOLOGICAL AUDIT LOG
          </span>
        </div>

        {history.length > 0 ? (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>
                  <th style={{ padding: '0.75rem' }}>TIMESTAMP</th>
                  <th style={{ padding: '0.75rem' }}>SCORE</th>
                  <th style={{ padding: '0.75rem' }}>POINTS</th>
                  <th style={{ padding: '0.75rem' }}>STATUS</th>
                  <th style={{ padding: '0.75rem' }}>PERSISTENCE</th>
                </tr>
              </thead>
              <tbody>
                {history.map((rec, i) => (
                  <tr key={rec.id || i} style={{ borderBottom: '1px solid rgba(27, 48, 69, 0.5)' }}>
                    <td style={{ padding: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>
                      {new Date(rec.timestamp).toLocaleString()}
                    </td>
                    <td style={{ padding: '0.75rem', fontFamily: 'var(--font-mono)', fontWeight: 700, color: rec.percentage >= 80 ? 'var(--color-primary)' : rec.percentage >= 50 ? 'var(--color-warning)' : 'var(--color-danger)' }}>
                      {rec.percentage}%
                    </td>
                    <td style={{ padding: '0.75rem', color: 'var(--text-secondary)' }}>
                      {rec.score} / {rec.totalPoints}
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      <span className={`badge ${rec.percentage >= 80 ? 'badge-green' : rec.percentage >= 50 ? 'badge-warning' : 'badge-danger'}`} style={{ fontSize: '0.65rem' }}>
                        {rec.percentage >= 80 ? 'READY' : rec.percentage >= 50 ? 'MODERATE' : 'AT RISK'}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem', fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: '#62768b' }}>
                      {rec.storage || 'Local Store'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-secondary)' }}>
            <p>No assessment records logged yet. Complete the Threat Readiness Assessment to populate historical telemetry.</p>
          </div>
        )}
      </div>
    </div>
  );
}
