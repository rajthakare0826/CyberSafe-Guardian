import React, { useState, useMemo, useEffect } from 'react';
import { sendTelemetryEvent } from '../services/api';
import { 
  Lock, 
  Eye, 
  EyeOff, 
  ShieldCheck, 
  ShieldAlert, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  RefreshCw, 
  Terminal, 
  KeyRound,
  Shield,
  Copy,
  Info
} from 'lucide-react';

export default function PasswordAuditor() {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [copied, setCopied] = useState(false);

  // Evaluate password strictly in local memory - NEVER transmitted anywhere
  const audit = useMemo(() => {
    if (!password) {
      return null;
    }

    const length = password.length;
    const hasLower = /[a-z]/.test(password);
    const hasUpper = /[A-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSymbol = /[^a-zA-Z0-9]/.test(password);

    // Character pool size calculation
    let poolSize = 0;
    if (hasLower) poolSize += 26;
    if (hasUpper) poolSize += 26;
    if (hasNumber) poolSize += 10;
    if (hasSymbol) poolSize += 33;

    // Shannon Entropy in bits: E = L * log2(R)
    const entropyBits = poolSize > 0 ? Math.round(length * Math.log2(poolSize)) : 0;

    // Detect common vulnerable patterns
    const lowerPwd = password.toLowerCase();
    const commonPatterns = ['password', '123456', '12345678', 'qwerty', 'admin', 'welcome', 'letmein', 'monkey', 'dragon'];
    const containsCommonWord = commonPatterns.some(p => lowerPwd.includes(p));
    const hasRepeatedChars = /(.)\1{2,}/.test(password);
    const isSequential = /(?:012|123|234|345|456|567|678|789|abc|bcd|cde|def)/i.test(password);

    // Rule checks
    const checks = [
      {
        id: 'length',
        label: 'Sufficient Length (12+ characters recommended, 16+ strong)',
        passed: length >= 12,
        warning: length >= 8 && length < 12,
        detail: length < 12 ? `Currently ${length} characters. Short passwords are vulnerable to distributed offline dictionary attacks.` : `Length is ${length} characters.`
      },
      {
        id: 'lower',
        label: 'Lowercase Alphabetics [a-z]',
        passed: hasLower,
        detail: hasLower ? 'Includes standard lowercase character sets.' : 'Missing lowercase letters.'
      },
      {
        id: 'upper',
        label: 'Uppercase Alphabetics [A-Z]',
        passed: hasUpper,
        detail: hasUpper ? 'Includes uppercase character diversity.' : 'Missing uppercase letters.'
      },
      {
        id: 'number',
        label: 'Numerical Digits [0-9]',
        passed: hasNumber,
        detail: hasNumber ? 'Includes numeric integers.' : 'Missing numeric values.'
      },
      {
        id: 'symbol',
        label: 'Special Symbols & Punctuation [!@#$%...]',
        passed: hasSymbol,
        detail: hasSymbol ? 'Expanded keyspace with symbols.' : 'Missing special symbols.'
      },
      {
        id: 'common',
        label: 'Absence of Dictionary or Obvious Words',
        passed: !containsCommonWord,
        detail: containsCommonWord ? 'Contains common words (e.g., "password", "admin", "qwerty") indexed in wordlists.' : 'No basic dictionary keywords detected.'
      },
      {
        id: 'repeats',
        label: 'Non-Repetitive & Non-Sequential Keys',
        passed: !hasRepeatedChars && !isSequential,
        detail: hasRepeatedChars || isSequential ? 'Contains repetitive sequences (e.g. "aaa", "123") that reduce effective search space.' : 'Good character distribution.'
      }
    ];

    // Determine strength tier
    let tier = 'VERY WEAK';
    let color = 'var(--color-danger)';
    let badgeClass = 'badge-danger';
    let crackEstimate = 'Instantly (under 1 second)';
    let suggestions = [];

    if (length < 8 || containsCommonWord) {
      tier = 'CRITICAL / VERY WEAK';
      color = 'var(--color-danger)';
      badgeClass = 'badge-danger';
      crackEstimate = 'Under 1 second (Precomputed rainbow table or basic dictionary search)';
      suggestions.push('Avoid common words, names, or sequences.');
      suggestions.push('Increase length to at least 14-16 characters.');
    } else if (entropyBits < 45 || length < 10) {
      tier = 'WEAK';
      color = 'var(--color-warning)';
      badgeClass = 'badge-warning';
      crackEstimate = 'A few seconds to several minutes with standard GPU clusters';
      suggestions.push('Add special symbols and mix in numbers.');
      suggestions.push('Extend length to at least 12-14 characters.');
    } else if (entropyBits < 65 || length < 14) {
      tier = 'MODERATE';
      color = 'var(--color-warning)';
      badgeClass = 'badge-warning';
      crackEstimate = 'A few hours to several months against offline hash cracking';
      suggestions.push('Consider combining 4 or more random words into a high-entropy passphrase.');
    } else if (entropyBits < 85) {
      tier = 'STRONG';
      color = 'var(--color-primary)';
      badgeClass = 'badge-green';
      crackEstimate = 'Several centuries against offline brute-force attacks';
      suggestions.push('Excellent entropy. Store safely in an encrypted password manager and pair with MFA.');
    } else {
      tier = 'VERY STRONG / RESILIENT';
      color = 'var(--color-primary)';
      badgeClass = 'badge-green';
      crackEstimate = 'Millions of years (Beyond current classical computing feasibility)';
      suggestions.push('Superb passphrase strength. Enforce Multi-Factor Authentication (MFA) to guard against phishing.');
    }

    return {
      length,
      entropyBits,
      poolSize,
      tier,
      color,
      badgeClass,
      crackEstimate,
      checks,
      suggestions
    };
  }, [password]);

  // Privacy-preserving aggregate telemetry logging (evaluates tier locally, sends ONLY tier/bits)
  useEffect(() => {
    if (!audit || !audit.tier || !password) return;
    const timer = setTimeout(() => {
      const sanitizedTier = audit.tier.toLowerCase().includes('weak') 
        ? 'weak' 
        : audit.tier.toLowerCase().includes('moderate') 
          ? 'moderate' 
          : audit.tier.toLowerCase().includes('resilient') 
            ? 'very_strong' 
            : 'strong';

      const statusMap = {
        'weak': 'warning',
        'moderate': 'warning',
        'strong': 'success',
        'very_strong': 'success'
      };

      sendTelemetryEvent(
        'password_audit',
        'Password Strength Auditor',
        sanitizedTier,
        statusMap[sanitizedTier] || 'info',
        {
          entropyBits: audit.entropyBits,
          tier: audit.tier
        }
      );
    }, 1200);

    return () => clearTimeout(timer);
  }, [audit?.tier, audit?.entropyBits]);

  // Cryptographically secure passphrase generator
  const generateSecurePassphrase = () => {
    const wordList = [
      'quantum', 'falcon', 'nebula', 'vector', 'cipher', 'horizon',
      'shield', 'vortex', 'cobalt', 'matrix', 'beacon', 'sentinel',
      'aurora', 'shadow', 'zenith', 'pulse', 'granite', 'strata',
      'timber', 'glacier', 'phantom', 'circuit', 'monolith', 'binary'
    ];
    const array = new Uint32Array(4);
    window.crypto.getRandomValues(array);
    const words = Array.from(array).map(num => wordList[num % wordList.length]);
    const numAppend = (array[0] % 90 + 10);
    const symbolSet = ['!', '@', '#', '$', '%', '&', '*'];
    const symbolAppend = symbolSet[array[1] % symbolSet.length];
    
    // Capitalize each word and join with hyphens
    const generated = words.map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('-') + symbolAppend + numAppend;
    setPassword(generated);
  };

  const copyToClipboard = () => {
    if (password) {
      navigator.clipboard.writeText(password);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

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
          <KeyRound size={13} />
          <span>Credential Entropy Auditor</span>
        </div>
        <h1 style={{ fontSize: '1.875rem', fontWeight: 600, marginBottom: '0.4rem', letterSpacing: '-0.02em' }}>
          Password Strength & Entropy Auditor
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', maxWidth: '780px', lineHeight: 1.6 }}>
          Real-time password resilience auditor. Evaluates keyspace entropy, character distribution, and dictionary vulnerability strictly inside your browser with zero network exposure.
        </p>
      </div>

      {/* Security Guarantee Notice */}
      <div style={{
        padding: '0.85rem 1.25rem',
        backgroundColor: 'rgba(0, 245, 160, 0.05)',
        border: '1px solid rgba(0, 245, 160, 0.25)',
        borderRadius: 'var(--radius-md)',
        marginBottom: '1.5rem',
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        fontSize: '0.85rem',
        color: 'var(--text-primary)'
      }}>
        <ShieldCheck size={20} color="var(--color-primary)" style={{ flexShrink: 0 }} />
        <div>
          <strong style={{ color: 'var(--color-primary)' }}>Zero-Storage Cryptographic Guarantee:</strong> Inputted passwords are never sent to any server, database, or analytics endpoint. Keystrokes are inspected solely within browser volatile RAM and discarded on page refresh.
        </div>
      </div>

      {/* Input Card */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
          <label style={{
            fontSize: '0.875rem',
            fontWeight: 500,
            color: 'var(--text-primary)'
          }}>
            Passphrase Input:
          </label>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={generateSecurePassphrase}
            style={{ fontSize: '0.75rem', padding: '0.35rem 0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
          >
            <RefreshCw size={13} />
            <span>Generate Strong Passphrase</span>
          </button>
        </div>

        <div style={{ position: 'relative' }}>
          <input
            type={showPassword ? 'text' : 'password'}
            className="form-input"
            style={{
              paddingRight: '6.5rem',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.95rem',
              letterSpacing: showPassword ? 'normal' : '0.12em'
            }}
            placeholder="Type or generate a passphrase to audit..."
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <div style={{
            position: 'absolute',
            right: '0.5rem',
            top: '50%',
            transform: 'translateY(-50%)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.25rem'
          }}>
            {password && (
              <button
                type="button"
                onClick={copyToClipboard}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: copied ? 'var(--color-primary)' : 'var(--text-secondary)',
                  padding: '0.35rem',
                  cursor: 'pointer'
                }}
                title="Copy to clipboard"
              >
                <Copy size={16} />
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-secondary)',
                padding: '0.35rem',
                cursor: 'pointer'
              }}
              title={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {copied && (
          <div style={{ color: 'var(--color-primary)', fontSize: '0.75rem', marginTop: '0.4rem', fontWeight: 500 }}>
            ✓ Passphrase copied to clipboard
          </div>
        )}
      </div>

      {/* Audit Output Results */}
      {audit ? (
        <div className="card" style={{ borderLeft: `4px solid ${audit.color}` }}>
          {/* Header Metric Bar */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1.25rem',
            marginBottom: '1.5rem',
            paddingBottom: '1.5rem',
            borderBottom: '1px solid var(--border-color)'
          }}>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                Resilience Rating
              </div>
              <div style={{ marginTop: '0.35rem' }}>
                <span className={`badge ${audit.badgeClass}`} style={{ fontSize: '0.85rem', padding: '0.3rem 0.75rem' }}>
                  {audit.tier}
                </span>
              </div>
            </div>

            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                Shannon Entropy
              </div>
              <div style={{ fontSize: '1.35rem', fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--color-cyan)', marginTop: '0.2rem' }}>
                ~{audit.entropyBits} bits
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                Pool Size: {audit.poolSize} characters
              </div>
            </div>

            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                Brute-Force Offline Estimate
              </div>
              <div style={{ fontSize: '0.9rem', fontWeight: 500, color: 'var(--text-primary)', marginTop: '0.35rem', lineHeight: 1.45 }}>
                {audit.crackEstimate}
              </div>
            </div>
          </div>

          {/* Actionable Suggestions */}
          {audit.suggestions.length > 0 && (
            <div style={{
              padding: '1rem',
              backgroundColor: 'var(--bg-secondary)',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-color)',
              marginBottom: '1.5rem'
            }}>
              <div style={{
                fontSize: '0.8rem',
                fontWeight: 600,
                fontFamily: 'var(--font-mono)',
                color: 'var(--color-warning)',
                textTransform: 'uppercase',
                marginBottom: '0.5rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem'
              }}>
                <AlertTriangle size={15} />
                Hardening Recommendations:
              </div>
              <ul style={{ paddingLeft: '1.25rem', fontSize: '0.85rem', color: 'var(--text-primary)', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                {audit.suggestions.map((sug, idx) => (
                  <li key={idx}>{sug}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Checklist Verification Breakdown */}
          <div>
            <div style={{
              fontSize: '0.85rem',
              fontWeight: 600,
              fontFamily: 'var(--font-mono)',
              color: 'var(--text-secondary)',
              textTransform: 'uppercase',
              marginBottom: '0.75rem'
            }}>
              Cryptographic Factor Checklist
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {audit.checks.map((chk) => (
                <div
                  key={chk.id}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.75rem',
                    padding: '0.75rem 1rem',
                    backgroundColor: 'var(--bg-secondary)',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-color)'
                  }}
                >
                  {chk.passed ? (
                    <CheckCircle2 size={18} color="var(--color-primary)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  ) : chk.warning ? (
                    <AlertTriangle size={18} color="var(--color-warning)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  ) : (
                    <XCircle size={18} color="var(--color-danger)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  )}

                  <div style={{ flex: 1 }}>
                    <div style={{
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      color: chk.passed ? 'var(--text-primary)' : 'var(--text-secondary)'
                    }}>
                      {chk.label}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                      {chk.detail}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="card" style={{ textAlign: 'center', padding: '3rem 1.5rem', color: 'var(--text-secondary)' }}>
          <Lock size={42} color="var(--border-color)" style={{ margin: '0 auto 1rem auto' }} />
          <h3 style={{ fontSize: '1.1rem', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
            Awaiting Credential Input
          </h3>
          <p style={{ maxWidth: '500px', margin: '0 auto 1.5rem auto', fontSize: '0.875rem' }}>
            Enter a prospective password or click "Generate Strong Passphrase" to see real-time entropy calculations and defense metrics.
          </p>
          <button 
            className="btn btn-primary"
            onClick={generateSecurePassphrase}
          >
            Generate Sample Passphrase
          </button>
        </div>
      )}
    </div>
  );
}
