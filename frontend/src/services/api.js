/**
 * CyberGuard API Client
 * Connects frontend modules to the Express REST API.
 * Features built-in fallback resilience for standalone evaluation.
 */

// Dynamic API base: uses VITE_API_BASE_URL in production, falls back to local Vite proxy '/api'
const getApiBase = () => {
  const envUrl = import.meta.env?.VITE_API_BASE_URL;
  if (envUrl && typeof envUrl === 'string' && envUrl.trim()) {
    let trimmed = envUrl.trim();
    if (trimmed.endsWith('/')) trimmed = trimmed.slice(0, -1);
    return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`;
  }
  return '/api';
};

const API_BASE = getApiBase();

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

/**
 * Safely parses response body as JSON.
 * Avoids throwing "Unexpected end of JSON input" on empty, HTML, or malformed bodies.
 */
async function safeParseResponse(res, fallbackMessage = 'Request failed') {
  if (!res) {
    return {
      ok: false,
      status: 0,
      data: null,
      message: 'No response received from server.'
    };
  }

  let text = '';
  try {
    text = await res.text();
  } catch (err) {
    return {
      ok: false,
      status: res.status,
      data: null,
      message: 'Failed to read response stream from server.'
    };
  }

  if (!text || !text.trim()) {
    let emptyMsg = `Server returned empty response (HTTP ${res.status}).`;
    if (res.status === 404) {
      emptyMsg = `API endpoint not found (HTTP 404). If deployed on Netlify, please configure the VITE_API_BASE_URL environment variable to point to your deployed backend URL.`;
    } else if (res.status === 502 || res.status === 504 || res.status === 500 || res.status === 503) {
      emptyMsg = `Authentication service unavailable (HTTP ${res.status}). The backend server is unreachable or offline.`;
    }
    return {
      ok: res.ok,
      status: res.status,
      data: null,
      isEmpty: true,
      message: res.ok ? '' : emptyMsg
    };
  }

  try {
    const data = JSON.parse(text);
    return {
      ok: res.ok,
      status: res.status,
      data,
      isEmpty: false,
      message: data?.message || (res.ok ? '' : `${fallbackMessage} (HTTP ${res.status})`)
    };
  } catch (parseErr) {
    // Non-JSON response (e.g. HTML error page or proxy error)
    let cleanMsg = `${fallbackMessage} (HTTP ${res.status}).`;
    if (res.status === 404) {
      cleanMsg = `API endpoint not found (HTTP 404). If deployed on Netlify, please set the VITE_API_BASE_URL environment variable to your deployed backend URL.`;
    } else if (res.status === 502 || res.status === 504 || res.status === 500 || res.status === 503) {
      cleanMsg = `Authentication gateway error (HTTP ${res.status}). The backend server is unreachable or offline.`;
    } else if (text.length < 120 && !text.includes('<')) {
      cleanMsg = text.trim();
    }
    return {
      ok: false,
      status: res.status,
      data: null,
      isHtmlOrText: true,
      message: cleanMsg
    };
  }
}

/* -------------------------------------------------------------------------- */
/* Public Health & Security Tools                                             */
/* -------------------------------------------------------------------------- */

export const checkHealth = async () => {
  try {
    const res = await fetch(`${API_BASE}/health`, { credentials: 'include' });
    const result = await safeParseResponse(res, 'Health check failed');
    if (!result.ok || !result.data) throw new Error(result.message || `HTTP error ${res.status}`);
    return result.data;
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
    const result = await safeParseResponse(res, 'Failed to fetch quiz questions');
    if (!result.ok || !result.data) throw new Error(result.message || `HTTP error ${res.status}`);
    return result.data;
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
    const result = await safeParseResponse(res, 'Failed to submit quiz answers');
    if (!result.ok || !result.data) throw new Error(result.message || `HTTP error ${res.status}`);
    return result.data;
  } catch (err) {
    console.warn('[CyberGuard API] Backend submission unavailable, calculating locally:', err);
    return evaluateQuizLocally(submissionPayload);
  }
};

export const fetchQuizHistory = async () => {
  try {
    const res = await fetch(`${API_BASE}/quiz/history`, { credentials: 'include' });
    const result = await safeParseResponse(res, 'Failed to fetch quiz history');
    if (!result.ok || !result.data) throw new Error(result.message || `HTTP error ${res.status}`);
    return result.data;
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
    const result = await safeParseResponse(res, 'Failed to analyze URL');
    if (!result.ok || !result.data) throw new Error(result.message || `HTTP error ${res.status}`);
    return result.data;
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
  let res;
  try {
    res = await fetch(`${API_BASE}/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ username, password })
    });
  } catch (netErr) {
    throw new Error(`Unable to reach the authentication server at ${API_BASE}. Please verify that the backend is online and accessible.`);
  }

  const result = await safeParseResponse(res, 'Authentication failed');

  if (!result.ok) {
    throw new Error(result.message || 'Authentication failed. Please verify your credentials.');
  }

  if (!result.data || typeof result.data !== 'object') {
    throw new Error('Invalid response received from authentication service.');
  }

  if (result.data.token) {
    setAdminToken(result.data.token);
  }
  return result.data;
};

export const adminLogoutApi = async () => {
  try {
    await fetch(`${API_BASE}/admin/logout`, {
      method: 'POST',
      headers: getAuthHeaders(),
      credentials: 'include'
    });
  } catch (e) {
    // Non-blocking logout network error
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
    const result = await safeParseResponse(res, 'Session check failed');
    if (!result.ok || !result.data) return { authenticated: false };
    return result.data;
  } catch (e) {
    return { authenticated: false };
  }
};

export const fetchAdminOverview = async (range = '30d') => {
  try {
    const res = await fetch(`${API_BASE}/admin/analytics/overview?range=${range}`, {
      headers: getAuthHeaders(),
      credentials: 'include'
    });
    const result = await safeParseResponse(res, 'Overview fetch failed');
    if (!result.ok) throw new Error(result.message || `Overview fetch failed: HTTP ${res.status}`);
    return result.data || {};
  } catch (err) {
    throw new Error(err.message || 'Failed to retrieve overview analytics.');
  }
};

export const fetchAdminUrlAnalytics = async (range = '30d') => {
  try {
    const res = await fetch(`${API_BASE}/admin/analytics/url-scans?range=${range}`, {
      headers: getAuthHeaders(),
      credentials: 'include'
    });
    const result = await safeParseResponse(res, 'URL analytics fetch failed');
    if (!result.ok) throw new Error(result.message || `URL analytics fetch failed: HTTP ${res.status}`);
    return result.data || {};
  } catch (err) {
    throw new Error(err.message || 'Failed to retrieve URL analytics.');
  }
};

export const fetchAdminPasswordAnalytics = async (range = '30d') => {
  try {
    const res = await fetch(`${API_BASE}/admin/analytics/passwords?range=${range}`, {
      headers: getAuthHeaders(),
      credentials: 'include'
    });
    const result = await safeParseResponse(res, 'Password analytics fetch failed');
    if (!result.ok) throw new Error(result.message || `Password analytics fetch failed: HTTP ${res.status}`);
    return result.data || {};
  } catch (err) {
    throw new Error(err.message || 'Failed to retrieve password analytics.');
  }
};

export const fetchAdminQuizAnalytics = async (range = '30d') => {
  try {
    const res = await fetch(`${API_BASE}/admin/analytics/quizzes?range=${range}`, {
      headers: getAuthHeaders(),
      credentials: 'include'
    });
    const result = await safeParseResponse(res, 'Quiz analytics fetch failed');
    if (!result.ok) throw new Error(result.message || `Quiz analytics fetch failed: HTTP ${res.status}`);
    return result.data || {};
  } catch (err) {
    throw new Error(err.message || 'Failed to retrieve quiz analytics.');
  }
};

export const fetchAdminKnowledgeAnalytics = async (range = '30d') => {
  try {
    const res = await fetch(`${API_BASE}/admin/analytics/knowledge?range=${range}`, {
      headers: getAuthHeaders(),
      credentials: 'include'
    });
    const result = await safeParseResponse(res, 'Knowledge analytics fetch failed');
    if (!result.ok) throw new Error(result.message || `Knowledge analytics fetch failed: HTTP ${res.status}`);
    return result.data || {};
  } catch (err) {
    throw new Error(err.message || 'Failed to retrieve knowledge analytics.');
  }
};

export const fetchAdminRecommendationsAnalytics = async (range = '30d') => {
  try {
    const res = await fetch(`${API_BASE}/admin/analytics/recommendations?range=${range}`, {
      headers: getAuthHeaders(),
      credentials: 'include'
    });
    const result = await safeParseResponse(res, 'Recommendations analytics fetch failed');
    if (!result.ok) throw new Error(result.message || `Recommendations analytics fetch failed: HTTP ${res.status}`);
    return result.data || {};
  } catch (err) {
    throw new Error(err.message || 'Failed to retrieve recommendations analytics.');
  }
};

export const fetchAdminAuditLogs = async (
  page = 1, 
  limit = 20, 
  category = 'all', 
  search = '', 
  status = 'all', 
  sortBy = 'created_at', 
  sortOrder = 'desc'
) => {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    category,
    search,
    status,
    sortBy,
    sortOrder
  });
  try {
    const res = await fetch(`${API_BASE}/admin/logs?${params.toString()}`, {
      headers: getAuthHeaders(),
      credentials: 'include'
    });
    const result = await safeParseResponse(res, 'Audit logs fetch failed');
    if (!result.ok) throw new Error(result.message || `Audit logs fetch failed: HTTP ${res.status}`);
    return result.data || { logs: [], pagination: { total: 0, page: 1, totalPages: 1 } };
  } catch (err) {
    throw new Error(err.message || 'Failed to retrieve audit logs.');
  }
};

export const purgeAdminAuditLogs = async (olderThanDays = 30) => {
  try {
    const res = await fetch(`${API_BASE}/admin/logs`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
      credentials: 'include',
      body: JSON.stringify({ olderThanDays })
    });
    const result = await safeParseResponse(res, 'Log purge failed');
    if (!result.ok) throw new Error(result.message || `Log purge failed: HTTP ${res.status}`);
    return result.data || { success: true };
  } catch (err) {
    throw new Error(err.message || 'Failed to execute log purge.');
  }
};

export const fetchAdminSystemHealth = async () => {
  try {
    const res = await fetch(`${API_BASE}/admin/system/health`, {
      headers: getAuthHeaders(),
      credentials: 'include'
    });
    const result = await safeParseResponse(res, 'System health fetch failed');
    if (!result.ok) throw new Error(result.message || `System health fetch failed: HTTP ${res.status}`);
    return result.data || { status: 'healthy' };
  } catch (err) {
    throw new Error(err.message || 'Failed to retrieve system health diagnostics.');
  }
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
