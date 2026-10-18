import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  ExternalLink, 
  Lock, 
  BookOpen, 
  Activity, 
  Compass, 
  AlertTriangle, 
  CheckCircle2, 
  ArrowRight,
  Database,
  Radio,
  Shield
} from 'lucide-react';
import { fetchQuizHistory, checkHealth } from '../services/api';

export default function Dashboard({ setActivePage, backendHealth }) {
  const [quizHistory, setQuizHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const history = await fetchQuizHistory();
        setQuizHistory(history);
      } catch (err) {
        console.error('Failed to load dashboard statistics:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const latestQuiz = quizHistory.length > 0 ? quizHistory[0] : null;

  return (
    <div className="container">
      {/* Top Banner */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1.5rem',
        marginBottom: '2rem',
        paddingBottom: '1.5rem',
        borderBottom: '1px solid var(--border-color)'
      }}>
        <div>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
            padding: '0.2rem 0.6rem',
            backgroundColor: 'rgba(0, 245, 160, 0.08)',
            border: '1px solid rgba(0, 245, 160, 0.25)',
            borderRadius: 'var(--radius-sm)',
            fontSize: '0.75rem',
            fontWeight: 500,
            color: 'var(--color-primary)',
            marginBottom: '0.65rem'
          }}>
            <Radio size={13} className="animate-pulse-subtle" />
            <span>Operational Defense Console</span>
          </div>
          <h1 style={{
            fontSize: '1.875rem',
            fontWeight: 600,
            color: 'var(--text-primary)',
            marginBottom: '0.4rem',
            letterSpacing: '-0.02em'
          }}>
            Cyber Threat Defense Operations
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', maxWidth: '680px', lineHeight: 1.6 }}>
            Unified cybersecurity analysis station. Audit credentials with local entropy tests, inspect suspicious web links via heuristic scanners, test threat readiness, and explore defensive countermeasures.
          </p>
        </div>

        {/* Telemetry Metrics Box */}
        <div style={{
          display: 'flex',
          gap: '0.875rem',
          flexWrap: 'wrap'
        }}>
          <div style={{
            backgroundColor: 'var(--bg-elevated)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)',
            padding: '0.75rem 1.15rem',
            minWidth: '150px'
          }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>
              Engine Status
            </div>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.45rem', 
              marginTop: '0.25rem',
              fontWeight: 600,
              fontSize: '0.875rem',
              fontFamily: 'var(--font-mono)',
              color: backendHealth?.status === 'ok' ? 'var(--color-primary)' : 'var(--color-cyan)'
            }}>
              <span style={{
                width: '7px',
                height: '7px',
                borderRadius: '50%',
                backgroundColor: backendHealth?.status === 'ok' ? 'var(--color-primary)' : 'var(--color-cyan)',
              }} />
              {backendHealth?.status === 'ok' ? 'Online (API)' : 'Active (Local)'}
            </div>
          </div>

          <div style={{
            backgroundColor: 'var(--bg-elevated)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)',
            padding: '0.75rem 1.15rem',
            minWidth: '150px'
          }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>
              Database Sync
            </div>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.45rem', 
              marginTop: '0.25rem',
              fontWeight: 600,
              fontSize: '0.875rem',
              fontFamily: 'var(--font-mono)',
              color: backendHealth?.database === 'connected' ? 'var(--color-primary)' : 'var(--color-warning)'
            }}>
              <Database size={14} />
              {backendHealth?.database === 'connected' ? 'Supabase' : 'Local Cache'}
            </div>
          </div>
        </div>
      </div>

      {/* Main Core Modules Grid */}
      <div style={{ marginBottom: '2.5rem' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '1.25rem'
        }}>
          <h2 style={{
            fontSize: '1.25rem',
            fontWeight: 600,
            color: 'var(--text-primary)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            <Shield size={18} color="var(--color-cyan)" />
            Security Defense Arsenal
          </h2>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 500 }}>
            6 modules active
          </span>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '1.25rem'
        }}>
          {/* Tool 1: Link Scanner */}
          <div 
            className="card" 
            style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              justifyContent: 'space-between',
              cursor: 'pointer',
              borderLeft: '3px solid var(--color-cyan)'
            }}
            onClick={() => setActivePage('link-scanner')}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <div style={{
                  padding: '0.5rem',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'rgba(0, 217, 255, 0.1)',
                  color: 'var(--color-cyan)'
                }}>
                  <ExternalLink size={19} />
                </div>
                <span className="badge badge-cyan">Heuristic Engine</span>
              </div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: '0.45rem', color: 'var(--text-primary)' }}>
                Suspicious Link Scanner
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.55 }}>
                Inspect URLs for deceptive indicators including bare IP addresses, missing HTTPS certificates, suspicious TLDs, and homoglyph character traps without visiting malicious targets.
              </p>
            </div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              color: 'var(--color-cyan)',
              fontSize: '0.85rem',
              fontWeight: 500,
              marginTop: '1.25rem'
            }}>
              <span>Launch Analyzer</span>
              <ArrowRight size={14} />
            </div>
          </div>

          {/* Tool 2: Password Auditor */}
          <div 
            className="card" 
            style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              justifyContent: 'space-between',
              cursor: 'pointer',
              borderLeft: '3px solid var(--color-primary)'
            }}
            onClick={() => setActivePage('password-auditor')}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <div style={{
                  padding: '0.5rem',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'rgba(0, 245, 160, 0.1)',
                  color: 'var(--color-primary)'
                }}>
                  <Lock size={19} />
                </div>
                <span className="badge badge-green">Zero-Storage Safe</span>
              </div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: '0.45rem', color: 'var(--text-primary)' }}>
                Password Strength Auditor
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.55 }}>
                Local client-side entropy calculator. Checks length, character sets, and sequential patterns with zero network transmission, safeguarding credentials completely.
              </p>
            </div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              color: 'var(--color-primary)',
              fontSize: '0.85rem',
              fontWeight: 500,
              marginTop: '1.25rem'
            }}>
              <span>Audit Credentials</span>
              <ArrowRight size={14} />
            </div>
          </div>

          {/* Tool 3: Threat Readiness Quiz */}
          <div 
            className="card" 
            style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              justifyContent: 'space-between',
              cursor: 'pointer',
              borderLeft: '3px solid #b580ff'
            }}
            onClick={() => setActivePage('quiz')}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <div style={{
                  padding: '0.5rem',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'rgba(181, 128, 255, 0.1)',
                  color: '#b580ff'
                }}>
                  <ShieldCheck size={19} />
                </div>
                <span className="badge badge-neutral" style={{ color: '#b580ff', borderColor: 'rgba(181, 128, 255, 0.3)' }}>Assessment</span>
              </div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: '0.45rem', color: 'var(--text-primary)' }}>
                Cyber Threat Readiness Quiz
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.55 }}>
                Interactive cyber preparedness assessment testing response to spear-phishing, social engineering, credential hygiene, and incident containment scenarios.
              </p>
            </div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              color: '#b580ff',
              fontSize: '0.85rem',
              fontWeight: 500,
              marginTop: '1.25rem'
            }}>
              <span>Start Assessment</span>
              <ArrowRight size={14} />
            </div>
          </div>

          {/* Tool 4: Knowledge Hub */}
          <div 
            className="card" 
            style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              justifyContent: 'space-between',
              cursor: 'pointer',
              borderLeft: '3px solid var(--color-warning)'
            }}
            onClick={() => setActivePage('knowledge-hub')}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <div style={{
                  padding: '0.5rem',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'rgba(255, 181, 71, 0.1)',
                  color: 'var(--color-warning)'
                }}>
                  <BookOpen size={19} />
                </div>
                <span className="badge badge-warning">Defensive Intel</span>
              </div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: '0.45rem', color: 'var(--text-primary)' }}>
                Safety Knowledge Hub
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.55 }}>
                Structured defensive guides covering MFA configurations, ransomware prevention, email attachment verification, and frontline incident containment steps.
              </p>
            </div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              color: 'var(--color-warning)',
              fontSize: '0.85rem',
              fontWeight: 500,
              marginTop: '1.25rem'
            }}>
              <span>Read Briefings</span>
              <ArrowRight size={14} />
            </div>
          </div>

          {/* Tool 5: Awareness Score */}
          <div 
            className="card" 
            style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              justifyContent: 'space-between',
              cursor: 'pointer',
              borderLeft: '3px solid var(--color-cyan)'
            }}
            onClick={() => setActivePage('awareness-score')}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <div style={{
                  padding: '0.5rem',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'rgba(0, 217, 255, 0.1)',
                  color: 'var(--color-cyan)'
                }}>
                  <Activity size={19} />
                </div>
                <span className="badge badge-cyan">Telemetry</span>
              </div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: '0.45rem', color: 'var(--text-primary)' }}>
                Awareness Score Dashboard
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.55 }}>
                Aggregated defensive readiness metrics based on real submitted quizzes, tool usage, and topic mastery. Transparent methodology with category breakdowns.
              </p>
            </div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              color: 'var(--color-cyan)',
              fontSize: '0.85rem',
              fontWeight: 500,
              marginTop: '1.25rem'
            }}>
              <span>View Scorecard</span>
              <ArrowRight size={14} />
            </div>
          </div>

          {/* Tool 6: Recommendations */}
          <div 
            className="card" 
            style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              justifyContent: 'space-between',
              cursor: 'pointer',
              borderLeft: '3px solid var(--color-primary)'
            }}
            onClick={() => setActivePage('recommendations')}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <div style={{
                  padding: '0.5rem',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'rgba(0, 245, 160, 0.1)',
                  color: 'var(--color-primary)'
                }}>
                  <Compass size={19} />
                </div>
                <span className="badge badge-green">Adaptive Rules</span>
              </div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: '0.45rem', color: 'var(--text-primary)' }}>
                Personalized Recommendations
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.55 }}>
                Deterministic rule-based defensive action items tailored to your specific quiz performance and detected weakness areas.
              </p>
            </div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              color: 'var(--color-primary)',
              fontSize: '0.85rem',
              fontWeight: 500,
              marginTop: '1.25rem'
            }}>
              <span>Review Action Items</span>
              <ArrowRight size={14} />
            </div>
          </div>
        </div>
      </div>

      {/* Real Available Data Summary & Security Advisories */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '1.5rem'
      }}>
        {/* Real Quiz Session Summary */}
        <div className="card">
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '1.25rem',
            borderBottom: '1px solid var(--border-color)',
            paddingBottom: '0.75rem'
          }}>
            <h3 style={{
              fontSize: '1rem',
              fontWeight: 600,
              color: 'var(--text-primary)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <Activity size={16} color="var(--color-cyan)" />
              Recent Assessment Record
            </h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {quizHistory.length} record{quizHistory.length !== 1 ? 's' : ''} stored
            </span>
          </div>

          {latestQuiz ? (
            <div>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '1rem',
                backgroundColor: 'var(--bg-secondary)',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-color)',
                marginBottom: '1rem'
              }}>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Latest Recorded Score
                  </div>
                  <div style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--color-primary)', fontFamily: 'var(--font-mono)' }}>
                    {latestQuiz.percentage}%
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    {latestQuiz.score} of {latestQuiz.totalPoints} points earned
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <span className={`badge ${latestQuiz.percentage >= 80 ? 'badge-green' : latestQuiz.percentage >= 50 ? 'badge-warning' : 'badge-danger'}`}>
                    {latestQuiz.percentage >= 80 ? 'Defense Ready' : latestQuiz.percentage >= 50 ? 'Moderate Readiness' : 'Hardening Needed'}
                  </span>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
                    {new Date(latestQuiz.timestamp).toLocaleDateString()}
                  </div>
                </div>
              </div>

              <button 
                className="btn btn-secondary" 
                style={{ width: '100%', fontSize: '0.85rem' }}
                onClick={() => setActivePage('awareness-score')}
              >
                Inspect Full Awareness Scorecard
              </button>
            </div>
          ) : (
            <div style={{
              textAlign: 'center',
              padding: '2rem 1rem',
              color: 'var(--text-secondary)'
            }}>
              <ShieldCheck size={36} color="var(--border-color)" style={{ margin: '0 auto 0.75rem auto' }} />
              <p style={{ fontSize: '0.9rem', marginBottom: '1rem' }}>
                No assessments recorded yet. Complete the Threat Readiness Quiz to benchmark your cyber hygiene score.
              </p>
              <button 
                className="btn btn-primary"
                onClick={() => setActivePage('quiz')}
              >
                Take Readiness Quiz
              </button>
            </div>
          )}
        </div>

        {/* Security Bulletins & Operational Tips */}
        <div className="card">
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '1.25rem',
            borderBottom: '1px solid var(--border-color)',
            paddingBottom: '0.75rem'
          }}>
            <h3 style={{
              fontSize: '1rem',
              fontWeight: 600,
              color: 'var(--text-primary)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <AlertTriangle size={16} color="var(--color-warning)" />
              Operational Security Advisories
            </h3>
            <span className="badge badge-warning">Advisory</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div style={{
              padding: '0.85rem',
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-sm)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                <span className="badge badge-cyan" style={{ fontSize: '0.68rem' }}>Protocol</span>
                <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                  QR Code Phishing ("Quishing") On The Rise
                </span>
              </div>
              <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                Physical stickers covering legitimate parking meters or desk notices redirect to credential-stealing spoof portals. Always inspect the decoded URL destination before proceeding.
              </p>
            </div>

            <div style={{
              padding: '0.85rem',
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-sm)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                <span className="badge badge-green" style={{ fontSize: '0.68rem' }}>Credentials</span>
                <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                  Migrate from SMS OTP to Hardware or Authenticator Apps
                </span>
              </div>
              <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                SMS-based multi-factor authentication is susceptible to SIM-swapping attacks. Time-based One-Time Passwords (TOTP) or FIDO2/Passkeys offer superior cryptographic protection.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
