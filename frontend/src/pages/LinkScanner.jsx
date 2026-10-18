import React, { useState } from 'react';
import { 
  ExternalLink, 
  AlertTriangle, 
  ShieldCheck, 
  ShieldAlert, 
  Info, 
  CheckCircle2, 
  HelpCircle,
  Copy,
  Terminal,
  Search
} from 'lucide-react';
import { analyzeUrlWithBackend } from '../services/api';

export default function LinkScanner() {
  const [urlInput, setUrlInput] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Sample pre-configured test cases for easy testing & viva demonstration
  const testCases = [
    {
      label: 'Legitimate Portal (HTTPS)',
      url: 'https://en.wikipedia.org/wiki/Computer_security',
      type: 'safe'
    },
    {
      label: 'Deceptive Brand Phishing (.xyz)',
      url: 'http://paypal-security-update.account-verification.xyz/login.php',
      type: 'malicious'
    },
    {
      label: 'Bare IP Address Host',
      url: 'http://192.168.1.105:8080/banking/auth-check',
      type: 'suspicious'
    },
    {
      label: 'Keyword Stuffing + High-Risk TLD',
      url: 'http://secure-login-apple-support.top/reset?token=92841',
      type: 'malicious'
    },
    {
      label: 'Userinfo @ Symbol Deception',
      url: 'http://microsoft.com@malicious-redirect-gateway.cc/login',
      type: 'malicious'
    }
  ];

  // Client-side heuristic analyzer
  const runHeuristicAnalysis = (rawInput) => {
    let clean = rawInput.trim();
    if (!clean) {
      setErrorMsg('Please provide a URL to analyze.');
      return;
    }
    setErrorMsg('');
    setAnalyzing(true);

    setTimeout(() => {
      try {
        let parsed;
        let originalHasProtocol = /^https?:\/\//i.test(clean);
        
        try {
          parsed = new URL(originalHasProtocol ? clean : `http://${clean}`);
        } catch (e) {
          setErrorMsg('Invalid URL syntax. Please enter a valid URL (e.g., https://example.com/path).');
          setAnalyzing(false);
          return;
        }

        const findings = [];
        let riskScore = 0; // 0 (Low) to 100 (Critical)

        const protocol = parsed.protocol.replace(':', '').toLowerCase();
        const hostname = parsed.hostname.toLowerCase();
        const pathname = parsed.pathname;
        const search = parsed.search;
        const port = parsed.port;
        const username = parsed.username;

        // 1. Check Protocol (HTTPS vs HTTP)
        if (protocol === 'https') {
          findings.push({
            id: 'proto',
            label: 'Cryptographic Protocol',
            status: 'pass',
            detail: 'Uses HTTPS. Transport layer communication is encrypted via TLS/SSL.',
            penalty: 0
          });
        } else {
          riskScore += 25;
          findings.push({
            id: 'proto',
            label: 'Unencrypted HTTP Protocol',
            status: 'warning',
            detail: 'Target uses plaintext HTTP without TLS. Data sent to this destination can be intercepted or modified by Man-in-the-Middle eavesdroppers.',
            penalty: 25
          });
        }

        // 2. Check for Raw IP Host
        const ipv4Regex = /^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$/;
        if (ipv4Regex.test(hostname)) {
          riskScore += 35;
          findings.push({
            id: 'ip-host',
            label: 'Direct IP Address Host',
            status: 'danger',
            detail: `Hostname is a raw IP address (${hostname}) instead of a registered domain name. Phishers frequently use raw IP servers to bypass domain reputation blocklists.`,
            penalty: 35
          });
        } else {
          findings.push({
            id: 'ip-host',
            label: 'Domain Name Resolution',
            status: 'pass',
            detail: `Uses registered domain name (${hostname}) rather than a raw IP address.`,
            penalty: 0
          });
        }

        // 3. Check for Userinfo / @ Symbol Trickery
        if (clean.includes('@') || username) {
          riskScore += 40;
          findings.push({
            id: 'at-symbol',
            label: 'Deceptive User-Info Delimiter (@)',
            status: 'danger',
            detail: 'The URL contains an "@" symbol. Browsers treat anything before the "@" as authentication metadata and navigate to the domain after the "@", a classic trick to spoof trusted brands.',
            penalty: 40
          });
        }

        // 4. Suspicious or High-Risk TLDs
        const suspiciousTlds = ['.xyz', '.top', '.work', '.loan', '.click', '.tk', '.ml', '.ga', '.cf', '.gq', '.cc', '.buzz', '.monster', '.country'];
        const matchedTld = suspiciousTlds.find(tld => hostname.endsWith(tld));
        if (matchedTld) {
          riskScore += 25;
          findings.push({
            id: 'tld',
            label: `High-Risk Top-Level Domain (${matchedTld})`,
            status: 'warning',
            detail: `The top-level domain ${matchedTld} is statistically favored by disposable phishing campaigns due to low acquisition cost and lax registrant validation.`,
            penalty: 25
          });
        }

        // 5. Excessive Subdomain Stacking
        const domainParts = hostname.split('.');
        if (domainParts.length >= 4 && !ipv4Regex.test(hostname)) {
          riskScore += 20;
          findings.push({
            id: 'subdomains',
            label: 'Excessive Subdomain Stacking',
            status: 'warning',
            detail: `The hostname contains ${domainParts.length - 2} subdomain levels. Attackers stack subdomains (e.g., login.bank.com.attacker.com) to visually mislead mobile users.`,
            penalty: 20
          });
        }

        // 6. Suspicious Phishing Keywords in Hostname or Path
        const phishingKeywords = ['login', 'signin', 'verify', 'verification', 'secure', 'account', 'update', 'banking', 'wallet', 'token', 'support', 'recover', 'billing'];
        const matchedKeywords = phishingKeywords.filter(kw => hostname.includes(kw) || pathname.toLowerCase().includes(kw));
        if (matchedKeywords.length > 0) {
          const penalty = Math.min(matchedKeywords.length * 10, 25);
          riskScore += penalty;
          findings.push({
            id: 'keywords',
            label: 'Credential Harvesting Keywords Detected',
            status: 'warning',
            detail: `Detected sensitive intent keywords: [${matchedKeywords.join(', ')}]. While legitimate login portals use these, their presence on unverified domains strongly correlates with phishing.`,
            penalty
          });
        }

        // 7. Hyphen Saturation in Domain Name
        const hyphenCount = (hostname.match(/-/g) || []).length;
        if (hyphenCount >= 2) {
          riskScore += 15;
          findings.push({
            id: 'hyphens',
            label: 'Hyphenated Brand Mimicry',
            status: 'warning',
            detail: `Hostname uses ${hyphenCount} hyphens. Attackers frequently join legitimate brand names with hyphens (e.g., paypal-secure-update) to register mimic domains.`,
            penalty: 15
          });
        }

        // 8. Non-Standard Port
        if (port && port !== '80' && port !== '443') {
          riskScore += 15;
          findings.push({
            id: 'port',
            label: `Non-Standard Web Port (${port})`,
            status: 'warning',
            detail: `URL routes through custom port :${port} rather than standard HTTPS (443) or HTTP (80). Legitimate consumer services rarely expose non-standard ports.`,
            penalty: 15
          });
        }

        // 9. Excessive URL Length
        if (clean.length > 90) {
          riskScore += 10;
          findings.push({
            id: 'length',
            label: 'Abnormally Long URL String',
            status: 'warning',
            detail: `Total length is ${clean.length} characters. Unusually long URLs are often used to conceal target hostnames inside truncated browser address bars.`,
            penalty: 10
          });
        }

        // Determine Final Classification
        let classification = 'LOW RISK';
        let badgeClass = 'badge-green';
        let alertIcon = ShieldCheck;
        let summaryText = 'No significant heuristic anomalies detected. The structural composition aligns with standard web formatting.';

        if (riskScore >= 45) {
          classification = 'HIGH RISK';
          badgeClass = 'badge-danger';
          alertIcon = ShieldAlert;
          summaryText = 'Multiple high-confidence phishing or evasion patterns identified. Engaging with this URL presents substantial risk of credential harvesting or malware delivery.';
        } else if (riskScore > 15) {
          classification = 'MODERATE RISK';
          badgeClass = 'badge-warning';
          alertIcon = AlertTriangle;
          summaryText = 'Several structural anomalies detected. Exercise heightened caution, verify the domain certificate manually, and do not input passwords.';
        }

        setAnalysis({
          rawUrl: clean,
          hostname,
          protocol,
          riskScore: Math.min(riskScore, 100),
          classification,
          badgeClass,
          alertIcon,
          summaryText,
          findings,
          timestamp: new Date().toLocaleTimeString(),
        });

      } catch (err) {
        setErrorMsg('Analysis failed: ' + err.message);
      } finally {
        setAnalyzing(false);
      }
    }, 450);
  };

  const handleTestClick = (testUrl) => {
    setUrlInput(testUrl);
    runHeuristicAnalysis(testUrl);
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
          backgroundColor: 'rgba(0, 217, 255, 0.08)',
          border: '1px solid rgba(0, 217, 255, 0.25)',
          borderRadius: 'var(--radius-sm)',
          fontSize: '0.75rem',
          fontWeight: 500,
          color: 'var(--color-cyan)',
          marginBottom: '0.65rem'
        }}>
          <ExternalLink size={13} />
          <span>Heuristic URL Inspection</span>
        </div>
        <h1 style={{ fontSize: '1.875rem', fontWeight: 600, marginBottom: '0.4rem', letterSpacing: '-0.02em' }}>
          Suspicious Link Scanner
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', maxWidth: '780px', lineHeight: 1.6 }}>
          Educational syntax and heuristic URL risk analyzer. Inspects domain anatomy, security protocol, TLD reputation flags, and brand spoofing tactics with zero network visits to protect your workstation.
        </p>
      </div>

      {/* Operational Caveat Banner */}
      <div style={{
        padding: '0.85rem 1.25rem',
        backgroundColor: 'rgba(255, 181, 71, 0.08)',
        border: '1px solid rgba(255, 181, 71, 0.3)',
        borderRadius: 'var(--radius-md)',
        marginBottom: '1.5rem',
        display: 'flex',
        alignItems: 'flex-start',
        gap: '0.75rem',
        fontSize: '0.85rem',
        color: 'var(--text-primary)'
      }}>
        <Info size={18} color="var(--color-warning)" style={{ flexShrink: 0, marginTop: '2px' }} />
        <div>
          <strong style={{ color: 'var(--color-warning)' }}>Heuristic Evaluation Caveat:</strong> Heuristic syntax analysis detects structural patterns commonly used by malicious actors. It cannot guarantee 100% phishing or malware immunity and cannot replace enterprise threat intelligence feeds, DNS blocklists, or sandbox detonation.
        </div>
      </div>

      {/* Input Form Card */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <form onSubmit={(e) => { e.preventDefault(); runHeuristicAnalysis(urlInput); }}>
          <label style={{
            display: 'block',
            fontSize: '0.875rem',
            fontWeight: 500,
            marginBottom: '0.5rem',
            color: 'var(--text-primary)'
          }}>
            Target URL for Inspection:
          </label>
          <div style={{
            display: 'flex',
            gap: '0.75rem',
            flexWrap: 'wrap'
          }}>
            <input
              type="text"
              className="form-input"
              style={{ flex: 1, minWidth: '280px', fontFamily: 'var(--font-mono)', fontSize: '0.9rem' }}
              placeholder="e.g. https://auth-verify-portal.top/login"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              disabled={analyzing}
            />
            <button
              type="submit"
              className="btn btn-cyan"
              disabled={analyzing}
              style={{ minWidth: '150px' }}
            >
              <Search size={15} />
              <span>{analyzing ? 'Analyzing URL...' : 'Inspect Link'}</span>
            </button>
          </div>
        </form>

        {errorMsg && (
          <div style={{ color: 'var(--color-danger)', fontSize: '0.85rem', marginTop: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <AlertTriangle size={15} />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Preset Demonstration Test Cases */}
        <div style={{ marginTop: '1.25rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border-color)' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500, marginBottom: '0.65rem' }}>
            Heuristic Test Cases (Demonstration Presets):
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {testCases.map((tc, idx) => (
              <button
                key={idx}
                type="button"
                className="btn btn-secondary"
                style={{ fontSize: '0.78rem', padding: '0.4rem 0.75rem' }}
                onClick={() => handleTestClick(tc.url)}
              >
                <span style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  backgroundColor: tc.type === 'safe' ? 'var(--color-primary)' : 'var(--color-danger)'
                }} />
                <span>{tc.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Analysis Results Display */}
      {analysis && (
        <div className="card" style={{ borderLeft: `4px solid ${analysis.riskScore >= 45 ? 'var(--color-danger)' : analysis.riskScore > 15 ? 'var(--color-warning)' : 'var(--color-primary)'}` }}>
          {/* Header Status Bar */}
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            marginBottom: '1.5rem',
            paddingBottom: '1rem',
            borderBottom: '1px solid var(--border-color)'
          }}>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                Heuristic Risk Classification
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.35rem' }}>
                <span className={`badge ${analysis.badgeClass}`} style={{ fontSize: '0.85rem', padding: '0.3rem 0.75rem' }}>
                  {analysis.classification}
                </span>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  Threat Risk Index: <strong style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>{analysis.riskScore} / 100</strong>
                </span>
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                Zero-Visit Isolation
              </div>
              <span className="badge badge-green" style={{ marginTop: '0.25rem' }}>
                Workstation Protected
              </span>
            </div>
          </div>

          {/* Target URL Readout */}
          <div style={{
            padding: '0.75rem 1rem',
            backgroundColor: 'var(--bg-secondary)',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-color)',
            fontSize: '0.875rem',
            wordBreak: 'break-all',
            marginBottom: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem'
          }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 500 }}>Target:</span>
            <span style={{ color: 'var(--color-cyan)', flex: 1, fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}>{analysis.rawUrl}</span>
          </div>

          {/* Assessment Summary Box */}
          <p style={{ color: 'var(--text-primary)', fontSize: '0.9375rem', marginBottom: '1.5rem', lineHeight: 1.6 }}>
            {analysis.summaryText}
          </p>

          {/* Detailed Indicator Breakdown */}
          <div>
            <div style={{
              fontSize: '0.875rem',
              fontWeight: 600,
              color: 'var(--text-primary)',
              marginBottom: '0.75rem'
            }}>
              Heuristic Indicator Breakdown ({analysis.findings.length} Factors Inspected)
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {analysis.findings.map((item, idx) => {
                const isPass = item.status === 'pass';
                const isDanger = item.status === 'danger';
                return (
                  <div
                    key={idx}
                    style={{
                      padding: '0.85rem 1rem',
                      backgroundColor: 'var(--bg-secondary)',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid',
                      borderColor: isPass ? 'rgba(0, 245, 160, 0.2)' : isDanger ? 'rgba(255, 77, 109, 0.3)' : 'rgba(255, 181, 71, 0.3)',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.75rem'
                    }}
                  >
                    {isPass ? (
                      <CheckCircle2 size={18} color="var(--color-primary)" style={{ flexShrink: 0, marginTop: '2px' }} />
                    ) : isDanger ? (
                      <ShieldAlert size={18} color="var(--color-danger)" style={{ flexShrink: 0, marginTop: '2px' }} />
                    ) : (
                      <AlertTriangle size={18} color="var(--color-warning)" style={{ flexShrink: 0, marginTop: '2px' }} />
                    )}

                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.2rem' }}>
                        <span style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                          {item.label}
                        </span>
                        {item.penalty > 0 && (
                          <span className="badge badge-danger" style={{ fontSize: '0.7rem' }}>
                            +{item.penalty} Risk
                          </span>
                        )}
                      </div>
                      <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                        {item.detail}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
