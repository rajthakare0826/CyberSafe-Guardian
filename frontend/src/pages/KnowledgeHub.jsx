import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  Search, 
  CheckCircle2, 
  ShieldCheck, 
  AlertTriangle, 
  Lock, 
  Key, 
  Terminal, 
  Download, 
  Globe, 
  RefreshCw, 
  UserCheck, 
  Flame,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

export default function KnowledgeHub({ onProgressUpdate }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [expandedId, setExpandedId] = useState(1);
  const [completedModules, setCompletedModules] = useState({});

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('cybersafe_completed_modules') || '{}');
      setCompletedModules(saved);
    } catch (e) {}
  }, []);

  const toggleComplete = (id) => {
    const updated = {
      ...completedModules,
      [id]: !completedModules[id]
    };
    setCompletedModules(updated);
    try {
      localStorage.setItem('cybersafe_completed_modules', JSON.stringify(updated));
      if (onProgressUpdate) onProgressUpdate(updated);
    } catch (e) {}
  };

  const modules = [
    {
      id: 1,
      category: 'Phishing',
      categoryTag: 'ATTACKS & PHISHING',
      title: 'Phishing & Social Engineering Countermeasures',
      icon: AlertTriangle,
      readTime: '4 min read',
      summary: 'Learn to recognize pretexting, urgent psychological triggers, and counterfeit domains before disclosing credentials.',
      content: [
        {
          heading: 'Anatomy of Modern Phishing Attacks',
          body: 'Phishing is no longer just poorly translated emails. Adversaries leverage spear-phishing (targeted context gathered from LinkedIn/public profiles), smishing (SMS lure), and quishing (fraudulent QR codes). They weaponize urgency ("Your account will be suspended in 2 hours") and authority ("Action required by the CEO") to induce impulsive compliance.'
        },
        {
          heading: 'Frontline Defensive Rules',
          body: '• Inspect Sender Header: Always verify the actual email address, not just the display name.\n• Out-of-Band Verification: If a contact requests emergency fund transfers or credential verification, confirm through a separate, pre-established phone number or in-person channel.\n• Never Trust Embedded Links: Navigate directly to the known official domain via bookmarks or browser address bar.'
        }
      ]
    },
    {
      id: 2,
      category: 'Credentials',
      categoryTag: 'CREDENTIALS & AUTH',
      title: 'Password Management & High-Entropy Passphrases',
      icon: Key,
      readTime: '3 min read',
      summary: 'Why password reuse creates cascading catastrophic breaches and how to use passphrases and password vaults effectively.',
      content: [
        {
          heading: 'The Fallacy of Complex Short Passwords',
          body: 'Short passwords with complex symbols (e.g., "P@$$w0rd1!") have low Shannon entropy and are vulnerable to modern GPU clusters capable of billions of hashes per second. In contrast, multi-word passphrases (e.g., "correct-horse-battery-staple") offer immense entropy while remaining humanly memorable.'
        },
        {
          heading: 'Core Rules for Credential Defense',
          body: '• Strict Non-Reuse: Never reuse passwords across email, banking, social, and gaming accounts. If one service leaks, credential stuffing bots attempt those pairs on thousands of sites.\n• Adopt Reputable Password Managers: Use encrypted vaults (Bitwarden, 1Password, KeePass) with hardware 2FA keys.'
        }
      ]
    },
    {
      id: 3,
      category: 'Credentials',
      categoryTag: 'CREDENTIALS & AUTH',
      title: 'Multi-Factor Authentication (MFA & Passkeys)',
      icon: Lock,
      readTime: '4 min read',
      summary: 'Evaluating authentication tiers: Why hardware FIDO2 keys and TOTP apps defeat SMS interception and SIM swaps.',
      content: [
        {
          heading: 'MFA Hierarchy of Protection',
          body: 'Not all MFA is equal:\n1. FIDO2 / Passkeys (Hardware security keys like YubiKey): Phishing-resistant cryptographically bound to the domain.\n2. TOTP Authenticator Apps (Google Authenticator, Aegis): Generates local rotating 6-digit codes.\n3. SMS OTP: Susceptible to SIM swapping, SS7 signaling eavesdropping, and phishing proxies (Evilginx).'
        },
        {
          heading: 'Defense Recommendation',
          body: 'Disable SMS verification wherever authenticator apps or Passkeys are supported. Store backup recovery codes securely in an encrypted vault.'
        }
      ]
    },
    {
      id: 4,
      category: 'System Hardening',
      categoryTag: 'SYSTEM HARDENING',
      title: 'Suspicious Attachments & Drive-by Downloads',
      icon: Download,
      readTime: '3 min read',
      summary: 'Safely handling suspicious email attachments, double extensions, and weaponized macros.',
      content: [
        {
          heading: 'Deceptive File Extension Tricks',
          body: 'Operating systems often hide file extensions by default. Attackers exploit this with double extensions such as "invoice.pdf.exe" or weaponized container files like `.iso`, `.vhd`, or `.lnk` shortcuts that execute PowerShell scripts upon opening.'
        },
        {
          heading: 'Operational Precautions',
          body: '• Never Enable Macros: Legitimate business documents do not require you to "Enable Content" or "Enable Editing" to be read.\n• Verify Hashes in Sandboxes: Upload suspicious files to reputation scanners or detonation sandboxes (like VirusTotal) before opening.'
        }
      ]
    },
    {
      id: 5,
      category: 'System Hardening',
      categoryTag: 'SYSTEM HARDENING',
      title: 'Safe Web Browsing & DNS Hygiene',
      icon: Globe,
      readTime: '4 min read',
      summary: 'Understanding TLS/SSL certificates, DNS hijacking, and browser isolation techniques.',
      content: [
        {
          heading: 'The Padlock Myth',
          body: 'The HTTPS lock icon merely means communication between your browser and the server is encrypted. Phishing sites also use free SSL certificates (Let\'s Encrypt). The padlock means your connection is private, NOT that the website owner is benevolent.'
        },
        {
          heading: 'Defensive DNS Protocols',
          body: 'Configure Encrypted DNS (DNS over HTTPS / DoH) with Quad9 or Cloudflare (1.1.1.2) to block known malware domains at the name-resolution level.'
        }
      ]
    },
    {
      id: 6,
      category: 'System Hardening',
      categoryTag: 'SYSTEM HARDENING',
      title: 'Patch Management & Zero-Day Vulnerability Cycles',
      icon: RefreshCw,
      readTime: '3 min read',
      summary: 'How software vulnerabilities (CVEs) are exploited and why rapid patch application is the premier defensive hygiene.',
      content: [
        {
          heading: 'The Window of Exposure',
          body: 'When a security vulnerability is published with a patch, threat actors reverse-engineer the update within 24 to 48 hours to create automated exploitation exploits targeting unpatched machines.'
        },
        {
          heading: 'Action Plan',
          body: '• Enable automatic updates on operating systems, browsers, and endpoint security agents.\n• Remove deprecated software and runtimes that no longer receive vendor security bulletins.'
        }
      ]
    },
    {
      id: 7,
      category: 'Credentials',
      categoryTag: 'CREDENTIALS & AUTH',
      title: 'Account Protection & Session Token Hijacking',
      icon: UserCheck,
      readTime: '4 min read',
      summary: 'How infostealer malware extracts session cookies to bypass MFA, and how to revoke compromised sessions.',
      content: [
        {
          heading: 'Session Hijacking Explained',
          body: 'Modern infostealers (e.g., RedLine, Lumma) do not just steal passwords; they dump browser SQLite cookie databases to extract active session tokens. Attackers import these tokens to access your accounts without needing passwords or MFA prompts.'
        },
        {
          heading: 'Mitigation Checklist',
          body: '• Log out of sessions on shared devices.\n• Audit "Active Sessions" and "Connected Apps / OAuth Permissions" monthly in your Google, Microsoft, and GitHub security settings.\n• Regularly clear sensitive persistent session cookies.'
        }
      ]
    },
    {
      id: 8,
      category: 'Incident Response',
      categoryTag: 'INCIDENT RESPONSE',
      title: 'First-Responder Incident Containment Playbook',
      icon: Flame,
      readTime: '5 min read',
      summary: 'Immediate, disciplined steps to take when a workstation or account is suspected of being compromised.',
      content: [
        {
          heading: 'Step 1: Network Isolation (Containment)',
          body: 'Immediately disconnect the affected machine from Wi-Fi and unplug the Ethernet cable. Do NOT power off or pull the plug immediately if forensic analysis is required, as RAM volatile memory contains critical adversary artifacts. Disconnecting network stops malware C2 beaconing and lateral movement.'
        },
        {
          heading: 'Step 2: Credential Revocation From a Clean Device',
          body: 'Using a known uncompromised device (e.g. mobile phone on cellular network), immediately change master passwords, terminate all active browser sessions globally, and regenerate MFA backup tokens.'
        },
        {
          heading: 'Step 3: Document & Notify',
          body: 'Record exact timestamps, observed anomalies, and files accessed. Report the event to your security team or service provider promptly.'
        }
      ]
    }
  ];

  const categories = ['ALL', 'ATTACKS & PHISHING', 'CREDENTIALS & AUTH', 'SYSTEM HARDENING', 'INCIDENT RESPONSE'];

  const filteredModules = modules.filter(m => {
    const matchesCat = activeCategory === 'ALL' || m.categoryTag === activeCategory;
    const matchesSearch = m.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          m.summary.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const completedCount = Object.values(completedModules).filter(Boolean).length;

  return (
    <div className="container">
      {/* Module Header */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.45rem',
          padding: '0.2rem 0.6rem',
          backgroundColor: 'rgba(255, 181, 71, 0.08)',
          border: '1px solid rgba(255, 181, 71, 0.25)',
          borderRadius: 'var(--radius-sm)',
          fontSize: '0.75rem',
          fontWeight: 500,
          color: 'var(--color-warning)',
          marginBottom: '0.65rem'
        }}>
          <BookOpen size={13} />
          <span>Defensive Security Briefings</span>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '1.875rem', fontWeight: 600, marginBottom: '0.4rem', letterSpacing: '-0.02em' }}>
              Safety Knowledge Hub
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', maxWidth: '780px', lineHeight: 1.6 }}>
              Essential defense doctrine and tactical playbooks. Master threat analysis principles, credential hardening, and rapid containment workflows.
            </p>
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '0.6rem 1rem',
            backgroundColor: 'var(--bg-elevated)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-sm)'
          }}>
            <ShieldCheck size={20} color="var(--color-primary)" />
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                Modules Completed
              </div>
              <div style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--color-primary)', marginTop: '0.1rem' }}>
                {completedCount} of {modules.length} Completed
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1rem',
        marginBottom: '1.5rem'
      }}>
        {/* Category Pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
          {categories.map((cat) => (
            <button
              key={cat}
              className="btn btn-secondary"
              style={{
                fontSize: '0.75rem',
                padding: '0.4rem 0.75rem',
                borderColor: activeCategory === cat ? 'var(--color-warning)' : 'var(--border-color)',
                color: activeCategory === cat ? 'var(--color-warning)' : 'var(--text-secondary)',
                backgroundColor: activeCategory === cat ? 'rgba(255, 181, 71, 0.1)' : 'var(--bg-card)'
              }}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div style={{ position: 'relative', width: '280px' }}>
          <Search size={16} color="var(--text-secondary)" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            className="form-input"
            style={{ paddingLeft: '2.4rem', fontSize: '0.85rem' }}
            placeholder="Search security briefings..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Briefing Modules List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {filteredModules.map((mod) => {
          const Icon = mod.icon;
          const isExpanded = expandedId === mod.id;
          const isDone = !!completedModules[mod.id];

          return (
            <div
              key={mod.id}
              className="card"
              style={{
                borderLeft: `4px solid ${isDone ? 'var(--color-primary)' : 'var(--border-color)'}`,
                padding: '1.25rem 1.5rem',
                transition: 'border-color 0.2s ease'
              }}
            >
              <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '1rem'
              }}>
                <div 
                  onClick={() => setExpandedId(isExpanded ? null : mod.id)}
                  style={{ display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer', flex: 1 }}
                >
                  <div style={{
                    padding: '0.6rem',
                    backgroundColor: 'rgba(255, 181, 71, 0.1)',
                    borderRadius: 'var(--radius-sm)',
                    color: 'var(--color-warning)'
                  }}>
                    <Icon size={20} />
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
                      <span className="badge badge-neutral" style={{ fontSize: '0.65rem' }}>{mod.categoryTag}</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>{mod.readTime}</span>
                    </div>
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                      {mod.title}
                    </h3>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{
                      fontSize: '0.75rem',
                      padding: '0.35rem 0.75rem',
                      borderColor: isDone ? 'var(--color-primary)' : 'var(--border-color)',
                      color: isDone ? 'var(--color-primary)' : 'var(--text-secondary)'
                    }}
                    onClick={() => toggleComplete(mod.id)}
                  >
                    <CheckCircle2 size={14} color={isDone ? 'var(--color-primary)' : 'currentColor'} />
                    <span>{isDone ? 'Marked Completed' : 'Mark as Read'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : mod.id)}
                    style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
                    aria-label="Expand briefing"
                  >
                    {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                  </button>
                </div>
              </div>

              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.75rem', lineHeight: 1.5 }}>
                {mod.summary}
              </p>

              {/* Collapsible Content */}
              {isExpanded && (
                <div style={{
                  marginTop: '1.25rem',
                  paddingTop: '1.25rem',
                  borderTop: '1px solid var(--border-color)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1.25rem'
                }}>
                  {mod.content.map((sec, secIdx) => (
                    <div key={secIdx}>
                      <h4 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--color-cyan)', marginBottom: '0.4rem', fontFamily: 'var(--font-mono)' }}>
                        {sec.heading}
                      </h4>
                      <p style={{ fontSize: '0.875rem', color: 'var(--text-primary)', whiteSpace: 'pre-line', lineHeight: 1.6 }}>
                        {sec.body}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {filteredModules.length === 0 && (
          <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
            <p>No security briefings match your search criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
}
