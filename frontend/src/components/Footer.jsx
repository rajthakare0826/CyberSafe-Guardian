import React from 'react';
import { Shield, Lock } from 'lucide-react';

export default function Footer({ setActivePage }) {
  return (
    <footer style={{
      backgroundColor: 'var(--bg-secondary)',
      borderTop: '1px solid var(--border-color)',
      padding: '2.5rem 0 2rem 0',
      color: 'var(--text-secondary)',
      fontSize: '0.85rem'
    }}>
      <div className="container">
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '2rem',
          marginBottom: '2rem'
        }}>
          {/* Brand & Mission */}
          <div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              color: 'var(--text-primary)',
              fontSize: '1.05rem',
              fontWeight: 600,
              marginBottom: '0.5rem'
            }}>
              <div style={{
                width: '24px',
                height: '24px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'rgba(0, 245, 160, 0.08)',
                border: '1px solid rgba(0, 245, 160, 0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--color-primary)'
              }}>
                <Shield size={14} />
              </div>
              <span>Cyber<span style={{ color: 'var(--color-primary)', fontWeight: 700 }}>Guard</span></span>
            </div>
            <p style={{ lineHeight: 1.6, color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
              Educational cyber threat defense workstation and security readiness platform. Built with real client-side heuristic inspection, zero-storage credential auditing, and defensive knowledge architecture.
            </p>
          </div>

          {/* Core Modules */}
          <div>
            <div style={{
              fontWeight: 600,
              color: 'var(--text-primary)',
              fontSize: '0.8125rem',
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              marginBottom: '0.75rem'
            }}>
              Core Security Modules
            </div>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.45rem', fontSize: '0.85rem' }}>
              <li>
                <a href="#link-scanner" onClick={(e) => { e.preventDefault(); setActivePage('link-scanner'); }}>
                  Suspicious Link Scanner
                </a>
              </li>
              <li>
                <a href="#password-auditor" onClick={(e) => { e.preventDefault(); setActivePage('password-auditor'); }}>
                  Password Strength Auditor
                </a>
              </li>
              <li>
                <a href="#quiz" onClick={(e) => { e.preventDefault(); setActivePage('quiz'); }}>
                  Threat Readiness Assessment
                </a>
              </li>
              <li>
                <a href="#knowledge-hub" onClick={(e) => { e.preventDefault(); setActivePage('knowledge-hub'); }}>
                  Safety Knowledge Hub
                </a>
              </li>
            </ul>
          </div>

          {/* Privacy & Zero-Knowledge Architecture */}
          <div>
            <div style={{
              fontWeight: 600,
              color: 'var(--text-primary)',
              fontSize: '0.8125rem',
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              marginBottom: '0.75rem'
            }}>
              Zero-Knowledge Architecture
            </div>
            <p style={{ fontSize: '0.825rem', lineHeight: 1.55, color: 'var(--text-secondary)' }}>
              Passphrase evaluations run strictly in local browser memory via client-side heuristics. No raw credentials or keystrokes are transmitted across networks or stored in databases.
            </p>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              marginTop: '0.75rem',
              fontSize: '0.75rem',
              color: 'var(--color-primary)',
              fontFamily: 'var(--font-mono)'
            }}>
              <Lock size={13} />
              <span>Client-side Cryptographic Isolation</span>
            </div>
          </div>
        </div>

        {/* Divider & Caveat */}
        <div style={{
          borderTop: '1px solid var(--border-color)',
          paddingTop: '1.5rem',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          fontSize: '0.75rem',
          color: 'var(--text-muted)'
        }}>
          <div>
            &copy; {new Date().getFullYear()} CyberGuard. Open Defense Architecture.
          </div>
          <div style={{ maxWidth: '640px', textAlign: 'right' }}>
            <span>Notice: Educational heuristic analyzer. Automated pattern scoring complements, but does not replace, enterprise threat intelligence feeds and authenticated sandbox execution.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
