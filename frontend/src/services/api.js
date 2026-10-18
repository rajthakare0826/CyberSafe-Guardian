/**
 * CyberGuard API Client
 * Connects frontend modules to the Express REST API.
 * Features built-in fallback resilience for standalone evaluation.
 */

const API_BASE = '/api';

// In-memory or session storage bearer token fallback
let adminToken = sessionStorage.getItem('cyberguard_admin_token') || null;

export const setAdminToken = (token) => {
  adminToken = token;
  if (token) {
    sessionStorage.setItem('cyberguard_admin_token', token);
  } else {
    sessionStorage.removeItem('cyberguard_admin_token');
  }
};

export const getStoredAdminToken = () => adminToken;

const getAuthHeaders = () => {
  const headers = { 'Content-Type': 'application/json' };
  if (adminToken) {
    headers['Authorization'] = `Bearer ${adminToken}`;
  }
  return headers;
};

/* -------------------------------------------------------------------------- */
/* Public Health & Security Tools                                             */
/* -------------------------------------------------------------------------- */

export const checkHealth = async () => {
  try {
    const res = await fetch(`${API_BASE}/health`, { credentials: 'include' });
    if (!res.ok) throw new Error(`HTTP error ${res.status}`);
    return await res.json();
  } catch (err) {
    return {
      status: 'offline',
      database: 'unconfigured',
      message: 'Backend server is offline or unreachable. Local heuristic mode active.',
      error: err.message,
    };
  }
};

export const fetchQuizQuestions = async () => {
  try {
    const res = await fetch(`${API_BASE}/quiz/questions`, { credentials: 'include' });
    if (!res.ok) throw new Error(`HTTP error ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn('[CyberGuard API] Falling back to local offline question bank:', err);
    return getOfflineQuizQuestions();
  }
};

export const submitQuizAnswers = async (submissionPayload) => {
  try {
    const res = await fetch(`${API_BASE}/quiz/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(submissionPayload),
    });
    if (!res.ok) throw new Error(`HTTP error ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn('[CyberGuard API] Backend submission unavailable, calculating locally:', err);
    return evaluateQuizLocally(submissionPayload);
  }
};

export const fetchQuizHistory = async () => {
  try {
    const res = await fetch(`${API_BASE}/quiz/history`, { credentials: 'include' });
    if (!res.ok) throw new Error(`HTTP error ${res.status}`);
    return await res.json();
  } catch (err) {
    const saved = localStorage.getItem('cybersafe_quiz_history');
    return saved ? JSON.parse(saved) : [];
  }
};

export const analyzeUrlWithBackend = async (url) => {
  try {
    const res = await fetch(`${API_BASE}/tools/analyze-url`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ url }),
    });
    if (!res.ok) throw new Error(`HTTP error ${res.status}`);
    return await res.json();
  } catch (err) {
    return null; // Will trigger client-side heuristic analyzer
  }
};

/* -------------------------------------------------------------------------- */
/* Privacy-Conscious Anonymous Telemetry                                      */
/* -------------------------------------------------------------------------- */

export const sendTelemetryEvent = async (event_category, feature_used, sanitized_result, status = 'info', metadata = {}) => {
  try {
    await fetch(`${API_BASE}/telemetry/event`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        event_category,
        feature_used,
        sanitized_result,
        status,
        metadata,
        session_id: 'browser-session-' + (window.name || 'default')
      })
    });
  } catch (e) {
    // Non-blocking telemetry
  }
};

/* -------------------------------------------------------------------------- */
/* Administrator Authentication & Protected Analytics                        */
/* -------------------------------------------------------------------------- */

export const adminLoginApi = async (username, password) => {
  const res = await fetch(`${API_BASE}/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ username, password })
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Authentication failed');
  }
  if (data.token) {
    setAdminToken(data.token);
  }
  return data;
};

export const adminLogoutApi = async () => {
  try {
    await fetch(`${API_BASE}/admin/logout`, {
      method: 'POST',
      headers: getAuthHeaders(),
      credentials: 'include'
    });
  } finally {
    setAdminToken(null);
  }
};

export const verifyAdminSessionApi = async () => {
  try {
    const res = await fetch(`${API_BASE}/admin/me`, {
      headers: getAuthHeaders(),
      credentials: 'include'
    });
    if (!res.ok) return { authenticated: false };
    return await res.json();
  } catch (e) {
    return { authenticated: false };
  }
};

export const fetchAdminOverview = async (range = '30d') => {
  const res = await fetch(`${API_BASE}/admin/analytics/overview?range=${range}`, {
    headers: getAuthHeaders(),
    credentials: 'include'
  });
  if (!res.ok) throw new Error(`Overview fetch failed: HTTP ${res.status}`);
  return await res.json();
};

export const fetchAdminUrlAnalytics = async (range = '30d') => {
  const res = await fetch(`${API_BASE}/admin/analytics/url-scans?range=${range}`, {
    headers: getAuthHeaders(),
    credentials: 'include'
  });
  if (!res.ok) throw new Error(`URL analytics fetch failed: HTTP ${res.status}`);
  return await res.json();
};

export const fetchAdminPasswordAnalytics = async (range = '30d') => {
  const res = await fetch(`${API_BASE}/admin/analytics/passwords?range=${range}`, {
    headers: getAuthHeaders(),
    credentials: 'include'
  });
  if (!res.ok) throw new Error(`Password analytics fetch failed: HTTP ${res.status}`);
  return await res.json();
};

export const fetchAdminQuizAnalytics = async (range = '30d') => {
  const res = await fetch(`${API_BASE}/admin/analytics/quizzes?range=${range}`, {
    headers: getAuthHeaders(),
    credentials: 'include'
  });
  if (!res.ok) throw new Error(`Quiz analytics fetch failed: HTTP ${res.status}`);
  return await res.json();
};

export const fetchAdminKnowledgeAnalytics = async (range = '30d') => {
  const res = await fetch(`${API_BASE}/admin/analytics/knowledge?range=${range}`, {
    headers: getAuthHeaders(),
    credentials: 'include'
  });
  if (!res.ok) throw new Error(`Knowledge analytics fetch failed: HTTP ${res.status}`);
  return await res.json();
};

export const fetchAdminRecommendationsAnalytics = async (range = '30d') => {
  const res = await fetch(`${API_BASE}/admin/analytics/recommendations?range=${range}`, {
    headers: getAuthHeaders(),
    credentials: 'include'
  });
  if (!res.ok) throw new Error(`Recommendations analytics fetch failed: HTTP ${res.status}`);
  return await res.json();
};

export const fetchAdminAuditLogs = async (page = 1, limit = 20, category = 'all') => {
  const res = await fetch(`${API_BASE}/admin/logs?page=${page}&limit=${limit}&category=${category}`, {
    headers: getAuthHeaders(),
    credentials: 'include'
  });
  if (!res.ok) throw new Error(`Audit logs fetch failed: HTTP ${res.status}`);
  return await res.json();
};

export const purgeAdminAuditLogs = async (olderThanDays = 30) => {
  const res = await fetch(`${API_BASE}/admin/logs`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
    credentials: 'include',
    body: JSON.stringify({ olderThanDays })
  });
  if (!res.ok) throw new Error(`Log purge failed: HTTP ${res.status}`);
  return await res.json();
};

export const fetchAdminSystemHealth = async () => {
  const res = await fetch(`${API_BASE}/admin/system/health`, {
    headers: getAuthHeaders(),
    credentials: 'include'
  });
  if (!res.ok) throw new Error(`System health fetch failed: HTTP ${res.status}`);
  return await res.json();
};

/* -------------------------------------------------------------------------- */
/* Offline Local Fallbacks                                                    */
/* -------------------------------------------------------------------------- */

function getOfflineQuizQuestions() {
  return [
    {
      id: 1,
      category: 'Phishing',
      question: 'You receive an urgent email from your "bank" asking you to click a link and verify your password within 24 hours to prevent account suspension. What is the safest response?',
      options: [
        'Click the link immediately to prevent your account from being locked',
        'Reply to the email asking for confirmation from a manager',
        'Navigate directly to your bank\'s known website through a browser bookmark or official app and check your notifications',
        'Forward the email to your friends to see if they received it too'
      ],
      points: 10
    },
    {
      id: 2,
      category: 'Credentials',
      question: 'Which of the following creates the most resilient defense against credential stuffing attacks?',
      options: [
        'Using your pet\'s name with numbers added at the end',
        'Using unique, high-entropy passwords or passphrases for every account, paired with a password manager and Multi-Factor Authentication',
        'Changing your password every 14 days to a slight variation of your previous password',
        'Writing your passwords in a sticky note taped under your keyboard'
      ],
      points: 10
    },
    {
      id: 3,
      category: 'Network Safety',
      question: 'When connecting to an open, public Wi-Fi network at a coffee shop or airport, what critical precaution should you take?',
      options: [
        'Ensure Bluetooth is turned to maximum range',
        'Disable your firewall so you receive stronger network signal',
        'Use an encrypted Virtual Private Network (VPN) and avoid entering sensitive credentials over unencrypted connections',
        'Turn off HTTPS in your web browser settings'
      ],
      points: 10
    },
    {
      id: 4,
      category: 'Social Engineering',
      question: 'An unknown caller claims to be from "IT Support" and urgently requests your one-time verification SMS code to fix an active security issue on your device. You should:',
      options: [
        'Read the code aloud to help them resolve the emergency',
        'Never share MFA codes with anyone; terminate the call and verify through official, verified organization channels',
        'Ask them what company they work for and share only half the code',
        'Wait 5 minutes before reading the code'
      ],
      points: 10
    },
    {
      id: 5,
      category: 'Ransomware & Malware',
      question: 'Which practice provides the best recovery mechanism if your workstation is hit by a ransomware attack?',
      options: [
        'Immediately pay the ransom in cryptocurrency',
        'Maintain regular, offline (air-gapped) or immutable backups of your critical data and test restore capabilities',
        'Restart your computer 5 times in safe mode',
        'Rename all your files with a .safe extension'
      ],
      points: 10
    },
    {
      id: 6,
      category: 'Patch Management',
      question: 'Why are routine operating system and application security updates critical for cyber defense?',
      options: [
        'They only change the user interface theme',
        'They patch newly discovered vulnerabilities that threat actors actively exploit in the wild',
        'They delete all temporary internet cookies',
        'They prevent physical theft of your laptop'
      ],
      points: 10
    }
  ];
}

function evaluateQuizLocally(submissionPayload) {
  const answers = submissionPayload.answers || {};
  const correctKeys = { 1: 2, 2: 1, 3: 2, 4: 1, 5: 1, 6: 1 };
  const explanations = {
    1: 'Legitimate institutions never demand immediate credential re-verification via urgent unsolicited email links. Always browse directly to the known official domain.',
    2: 'Credential stuffing relies on reused passwords across multiple websites. Unique credentials and MFA stop credential stuffing even if one service experiences a breach.',
    3: 'Public Wi-Fi networks are vulnerable to Man-in-the-Middle (MitM) eavesdropping and rogue access points. A reputable VPN encrypts your traffic end-to-end.',
    4: 'MFA one-time passcodes (OTPs) are confidential access keys. Legitimate IT technicians will NEVER ask you to disclose your MFA prompt or OTP.',
    5: 'Immutable and offline (3-2-1 backup strategy) backups ensure you can restore system integrity without succumbing to extortion or data loss.',
    6: 'Security advisories and CVE patches close exploitable zero-day and n-day vulnerabilities before automated scanning tools find your unpatched devices.'
  };

  let score = 0;
  let total = Object.keys(correctKeys).length * 10;
  const breakdown = { Phishing: 0, Credentials: 0, 'Network Safety': 0, 'Social Engineering': 0, 'Ransomware & Malware': 0, 'Patch Management': 0 };
  const categories = { 1: 'Phishing', 2: 'Credentials', 3: 'Network Safety', 4: 'Social Engineering', 5: 'Ransomware & Malware', 6: 'Patch Management' };

  const results = {};
  for (const [qId, correctIdx] of Object.entries(correctKeys)) {
    const userChoice = answers[qId];
    const isCorrect = userChoice === correctIdx;
    if (isCorrect) {
      score += 10;
      breakdown[categories[qId]] = 100;
    } else {
      breakdown[categories[qId]] = 0;
    }
    results[qId] = {
      userAnswer: userChoice,
      correctAnswer: correctIdx,
      isCorrect,
      explanation: explanations[qId]
    };
  }

  const record = {
    id: 'local-' + Date.now(),
    score,
    totalPoints: total,
    percentage: Math.round((score / total) * 100),
    breakdown,
    results,
    timestamp: new Date().toISOString(),
    storage: 'local-client'
  };

  try {
    const prev = JSON.parse(localStorage.getItem('cybersafe_quiz_history') || '[]');
    prev.unshift(record);
    localStorage.setItem('cybersafe_quiz_history', JSON.stringify(prev.slice(0, 15)));
  } catch (e) {}

  return record;
}
