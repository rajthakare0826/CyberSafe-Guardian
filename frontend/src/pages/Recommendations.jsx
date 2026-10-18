import React, { useState, useEffect } from 'react';
import { 
  Compass, 
  ShieldCheck, 
  AlertTriangle, 
  ArrowRight, 
  CheckCircle2, 
  ExternalLink, 
  Lock, 
  BookOpen, 
  RefreshCw,
  Terminal,
  Info
} from 'lucide-react';
import { fetchQuizHistory } from '../services/api';

export default function Recommendations({ setActivePage }) {
  const [latestQuiz, setLatestQuiz] = useState(null);
  const [completedModules, setCompletedModules] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const history = await fetchQuizHistory();
        if (history.length > 0) {
          setLatestQuiz(history[0]);
        }
        const saved = JSON.parse(localStorage.getItem('cybersafe_completed_modules') || '{}');
        setCompletedModules(saved);
      } catch (e) {
        console.error('Failed to load recommendation data:', e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Compute adaptive rules based on real assessment answers
  const generateRules = () => {
    const list = [];
    const answers = latestQuiz?.results || {};
    const hasTakenQuiz = !!latestQuiz;

    // Rule 1: Phishing Awareness
    const q1 = answers[1]; // Phishing question
    if (!hasTakenQuiz || (q1 && !q1.isCorrect)) {
      list.push({
        id: 'rec-phishing',
        priority: 'HIGH PRIORITY',
        badgeClass: 'badge-danger',
        title: 'Hardening Against Phishing & Social Engineering',
        trigger: hasTakenQuiz ? 'Triggered by incorrect response on the Banking Phishing scenario.' : 'Assessment not yet completed (Baseline Recommendation).',
        description: 'Attackers create high-urgency artificial crises to trick victims into clicking credential harvesters. Practice inspecting raw URLs with the Suspicious Link Scanner before opening any unverified communication.',
        actionLabel: 'Launch Link Scanner',
        actionTarget: 'link-scanner',
        icon: ExternalLink
      });
    }

    // Rule 2: Credential & Passphrase Hygiene
    const q2 = answers[2]; // Credential stuffing & unique passwords
    if (!hasTakenQuiz || (q2 && !q2.isCorrect)) {
      list.push({
        id: 'rec-passwords',
        priority: 'HIGH PRIORITY',
        badgeClass: 'badge-danger',
        title: 'Eliminate Password Reuse & Audit Entropy',
        trigger: hasTakenQuiz ? 'Triggered by missed question on Credential Stuffing defenses.' : 'Baseline Credential Defense Guidance.',
        description: 'Reusing variations of familiar passwords exposes you to automated credential stuffing bots whenever any external website experiences a breach. Migrate to high-entropy passphrases verified in the Password Auditor.',
        actionLabel: 'Audit Credentials',
        actionTarget: 'password-auditor',
        icon: Lock
      });
    }

    // Rule 3: Network Security & Untrusted Wi-Fi
    const q3 = answers[3]; // Public Wi-Fi
    if (q3 && !q3.isCorrect) {
      list.push({
        id: 'rec-wifi',
        priority: 'MEDIUM PRIORITY',
        badgeClass: 'badge-warning',
        title: 'Defend Untrusted Public Wi-Fi Channels',
        trigger: 'Triggered by missed question on public network vulnerabilities.',
        description: 'Public Wi-Fi networks allow adjacent threat actors to perform ARP poisoning and SSL stripping attacks. Always route internet traffic through an encrypted VPN when away from trusted networks.',
        actionLabel: 'Read Safe Browsing Briefing',
        actionTarget: 'knowledge-hub',
        icon: BookOpen
      });
    }

    // Rule 4: Social Engineering & MFA Secrets
    const q4 = answers[4]; // IT Support OTP request
    if (q4 && !q4.isCorrect) {
      list.push({
        id: 'rec-mfa',
        priority: 'CRITICAL PRIORITY',
        badgeClass: 'badge-danger',
        title: 'Never Disclose One-Time MFA Passcodes',
        trigger: 'Triggered by incorrect choice on IT Support telephone verification.',
        description: 'Legitimate IT support technicians and service providers will NEVER require you to read or transmit one-time SMS or authenticator passcodes. Treat all unsolicited requests as active credential compromise attempts.',
        actionLabel: 'Review MFA Architecture',
        actionTarget: 'knowledge-hub',
        icon: BookOpen
      });
    }

    // Rule 5: Immutable Backups against Ransomware
    const q5 = answers[5]; // Ransomware recovery
    if (q5 && !q5.isCorrect) {
      list.push({
        id: 'rec-backup',
        priority: 'MEDIUM PRIORITY',
        badgeClass: 'badge-warning',
        title: 'Establish 3-2-1 Offline & Immutable Data Backups',
        trigger: 'Triggered by missed scenario on ransomware recovery protocols.',
        description: 'Paying ransoms does not guarantee file decryption and fuels further extortion campaigns. Maintain offline, air-gapped backups to ensure guaranteed recovery capabilities.',
        actionLabel: 'Study Incident Response Guide',
        actionTarget: 'knowledge-hub',
        icon: BookOpen
      });
    }

    // Rule 6: Patch Management
    const q6 = answers[6]; // OS updates
    if (q6 && !q6.isCorrect) {
      list.push({
        id: 'rec-patch',
        priority: 'MEDIUM PRIORITY',
        badgeClass: 'badge-warning',
        title: 'Enable Automated Security Patch Schedules',
        trigger: 'Triggered by missed question on CVE vulnerabilities.',
        description: 'Exploitation scripts scan the internet for unpatched systems within hours of CVE publications. Keep operating system auto-updates permanently enabled.',
        actionLabel: 'View Patch Management Briefing',
        actionTarget: 'knowledge-hub',
        icon: BookOpen
      });
    }

    // Rule 7: Knowledge Hub Completion Gap
    const completedCount = Object.values(completedModules).filter(Boolean).length;
    if (completedCount < 4) {
      list.push({
        id: 'rec-knowledge',
        priority: 'RECOMMENDED',
        badgeClass: 'badge-cyan',
        title: 'Complete Core Defensive Doctrine Briefings',
        trigger: `Currently completed ${completedCount} of 8 knowledge modules.`,
        description: 'Deepen your foundational understanding of attack kill chains and defense countermeasures across the Safety Knowledge Hub.',
        actionLabel: 'Open Knowledge Hub',
        actionTarget: 'knowledge-hub',
        icon: BookOpen
      });
    }

    // Rule 8: Low Quiz Score remediation
    if (hasTakenQuiz && latestQuiz.percentage < 70) {
      list.push({
        id: 'rec-retake',
        priority: 'RECOMMENDED',
        badgeClass: 'badge-cyan',
        title: 'Retake Assessment to Validate Defense Competence',
        trigger: `Latest assessment recorded at ${latestQuiz.percentage}%.`,
        description: 'After reviewing the technical explanations and briefings, re-attempt the Threat Readiness Assessment to measure comprehension gains.',
        actionLabel: 'Retake Assessment',
        actionTarget: 'quiz',
        icon: RefreshCw
      });
    }

    return list;
  };

  const recommendations = generateRules();

  return (
    <div className="container">
      {/* Module Header */}
      <div style={{ marginBottom: '2rem' }}>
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
          <Compass size={13} />
          <span>Adaptive Remediation Rules</span>
        </div>
        <h1 style={{ fontSize: '1.875rem', fontWeight: 600, marginBottom: '0.4rem', letterSpacing: '-0.02em' }}>
          Personalized Recommendations
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', maxWidth: '780px', lineHeight: 1.6 }}>
          Deterministic, rule-based defensive action items tailored to your specific quiz responses, identified vulnerability patterns, and application engagement.
        </p>
      </div>

      {/* Advisory Caveat */}
      <div style={{
        padding: '0.85rem 1.25rem',
        backgroundColor: 'rgba(0, 245, 160, 0.05)',
        border: '1px solid rgba(0, 245, 160, 0.25)',
        borderRadius: 'var(--radius-md)',
        marginBottom: '1.5rem',
        display: 'flex',
        alignItems: 'flex-start',
        gap: '0.75rem',
        fontSize: '0.85rem',
        color: 'var(--text-primary)'
      }}>
        <Info size={18} color="var(--color-primary)" style={{ flexShrink: 0, marginTop: '2px' }} />
        <div>
          <strong style={{ color: 'var(--color-primary)' }}>Remediation Disclaimer:</strong> These tailored recommendations are educational hygiene practices designed to reinforce defensive security fundamentals. They do not constitute legal, regulatory, or certified enterprise compliance consulting.
        </div>
      </div>

      {/* Recommendations Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {recommendations.map((rec) => {
          const ActionIcon = rec.icon;
          return (
            <div
              key={rec.id}
              className="card"
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
                borderLeft: `4px solid ${rec.priority.includes('HIGH') || rec.priority.includes('CRITICAL') ? 'var(--color-danger)' : rec.priority.includes('MEDIUM') ? 'var(--color-warning)' : 'var(--color-cyan)'}`
              }}
            >
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <span className={`badge ${rec.badgeClass}`}>
                    {rec.priority}
                  </span>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                    {rec.title}
                  </h3>
                </div>

                <button
                  className="btn btn-secondary"
                  style={{ fontSize: '0.825rem', padding: '0.4rem 0.85rem' }}
                  onClick={() => setActivePage(rec.actionTarget)}
                >
                  <ActionIcon size={14} />
                  <span>{rec.actionLabel}</span>
                  <ArrowRight size={14} />
                </button>
              </div>

              <div style={{
                fontSize: '0.75rem',
                color: 'var(--color-cyan)',
                backgroundColor: 'var(--bg-secondary)',
                padding: '0.4rem 0.75rem',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-color)',
                display: 'inline-block'
              }}>
                <strong style={{ color: 'var(--text-muted)' }}>Trigger Rule:</strong> {rec.trigger}
              </div>

              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.55 }}>
                {rec.description}
              </p>
            </div>
          );
        })}

        {recommendations.length === 0 && (
          <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
            <CheckCircle2 size={40} color="var(--color-primary)" style={{ margin: '0 auto 1rem auto' }} />
            <h3 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>All Assessment Rules Cleared</h3>
            <p>Your current assessment performance demonstrates strong defensive hygiene across all evaluated vectors.</p>
          </div>
        )}
      </div>
    </div>
  );
}
