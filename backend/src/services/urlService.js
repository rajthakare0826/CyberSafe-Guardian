/**
 * URL Heuristic Verification Service
 * Evaluates structural syntax, reputation markers, and protocol flags.
 * Crucial: Never initiates network connections to the destination URL.
 */

export const analyzeUrlSyntax = (inputUrl) => {
  let clean = inputUrl.trim();
  const hasProtocol = /^https?:\/\//i.test(clean);
  const parseTarget = hasProtocol ? clean : `http://${clean}`;

  let parsed;
  try {
    parsed = new URL(parseTarget);
  } catch (err) {
    throw new Error('Malformed URL syntax provided.');
  }

  const hostname = parsed.hostname.toLowerCase();
  const protocol = parsed.protocol.replace(':', '').toLowerCase();
  const pathname = parsed.pathname;
  const port = parsed.port;
  const username = parsed.username;

  const findings = [];
  let riskScore = 0;

  // 1. Protocol check
  if (protocol === 'https') {
    findings.push({
      category: 'Protocol',
      indicator: 'Encrypted HTTPS',
      riskImpact: 0,
      description: 'Communication encrypted via Transport Layer Security (TLS).'
    });
  } else {
    riskScore += 25;
    findings.push({
      category: 'Protocol',
      indicator: 'Plaintext HTTP',
      riskImpact: 25,
      description: 'Traffic transmitted unencrypted; prone to interception and manipulation.'
    });
  }

  // 2. IP Host check
  const ipv4Regex = /^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$/;
  if (ipv4Regex.test(hostname)) {
    riskScore += 35;
    findings.push({
      category: 'Host',
      indicator: 'Raw IP Hostname',
      riskImpact: 35,
      description: 'Host is a raw IP address, frequently utilized in disposable phishing servers.'
    });
  }

  // 3. Userinfo / @ symbol
  if (clean.includes('@') || username) {
    riskScore += 40;
    findings.push({
      category: 'Deception',
      indicator: 'User-Info Delimiter (@)',
      riskImpact: 40,
      description: 'Contains @ symbol used to mislead human inspection regarding the true destination host.'
    });
  }

  // 4. Suspicious TLD
  const highRiskTlds = ['.xyz', '.top', '.work', '.loan', '.click', '.tk', '.ml', '.ga', '.cf', '.gq', '.cc'];
  const matchedTld = highRiskTlds.find(tld => hostname.endsWith(tld));
  if (matchedTld) {
    riskScore += 25;
    findings.push({
      category: 'Reputation',
      indicator: `High-Risk TLD (${matchedTld})`,
      riskImpact: 25,
      description: 'Top-level domain known for disproportionate prevalence in automated abuse campaigns.'
    });
  }

  // 5. Phishing keywords
  const keywords = ['login', 'signin', 'verify', 'account', 'update', 'banking', 'wallet', 'token', 'security'];
  const matched = keywords.filter(k => hostname.includes(k) || pathname.toLowerCase().includes(k));
  if (matched.length > 0) {
    const penalty = Math.min(matched.length * 10, 25);
    riskScore += penalty;
    findings.push({
      category: 'Intent',
      indicator: 'Credential Harvesting Lexicon',
      riskImpact: penalty,
      description: `Contains sensitive keywords [${matched.join(', ')}].`
    });
  }

  const normalizedScore = Math.min(riskScore, 100);
  let classification = 'LOW RISK';
  if (normalizedScore >= 45) classification = 'HIGH RISK';
  else if (normalizedScore > 15) classification = 'MODERATE RISK';

  return {
    url: clean,
    hostname,
    protocol,
    riskScore: normalizedScore,
    classification,
    findings,
    analyzedAt: new Date().toISOString(),
    engine: 'CyberSafe Heuristic Parser v1.0'
  };
};
