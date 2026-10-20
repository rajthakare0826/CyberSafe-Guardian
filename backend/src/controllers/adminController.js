import { 
  verifyAdminCredentials 
} from '../services/authService.js';
import {
  getOverviewMetrics,
  getUrlScanAnalytics,
  getPasswordAnalytics,
  getQuizAnalytics,
  getKnowledgeAnalytics,
  getRecommendationsAnalytics,
  getAuditLogs,
  purgeAuditLogs
} from '../services/analyticsService.js';
import { isSupabaseConfigured, isAdminClientConfigured } from '../services/supabaseClient.js';

export const adminLogin = async (req, res, next) => {
  try {
    const { username, password } = req.body || {};
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username and password are required.'
      });
    }
    const rawIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';
    const clientIp = typeof rawIp === 'string' ? rawIp.split(',')[0].trim() : '127.0.0.1';

    const authResult = await verifyAdminCredentials(username, password, clientIp);

    if (!authResult.success) {
      return res.status(authResult.status || 401).json({
        success: false,
        message: authResult.message
      });
    }

    // Set secure HTTP-only session cookie
    const isProd = process.env.NODE_ENV === 'production';
    res.cookie('cybersafe_admin_token', authResult.token, {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? 'none' : 'lax',
      maxAge: 2 * 60 * 60 * 1000 // 2 hours
    });

    res.status(200).json({
      success: true,
      token: authResult.token, // Return token for Authorization header fallback across origins
      user: authResult.user
    });
  } catch (err) {
    next(err);
  }
};

export const adminLogout = (req, res) => {
  const isProd = process.env.NODE_ENV === 'production';
  res.clearCookie('cybersafe_admin_token', {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax'
  });
  res.status(200).json({
    success: true,
    message: 'Administrator session successfully terminated.'
  });
};

export const getMe = (req, res) => {
  if (req.admin) {
    return res.status(200).json({
      authenticated: true,
      user: {
        username: req.admin.sub,
        role: req.admin.role
      }
    });
  }
  res.status(200).json({ authenticated: false });
};

export const getOverview = async (req, res, next) => {
  try {
    const range = req.query.range || '30d';
    const data = await getOverviewMetrics(range);
    res.status(200).json(data);
  } catch (err) {
    next(err);
  }
};

export const getUrlAnalytics = async (req, res, next) => {
  try {
    const range = req.query.range || '30d';
    const data = await getUrlScanAnalytics(range);
    res.status(200).json(data);
  } catch (err) {
    next(err);
  }
};

export const getPasswordAnalyticsController = async (req, res, next) => {
  try {
    const range = req.query.range || '30d';
    const data = await getPasswordAnalytics(range);
    res.status(200).json(data);
  } catch (err) {
    next(err);
  }
};

export const getQuizAnalyticsController = async (req, res, next) => {
  try {
    const range = req.query.range || '30d';
    const data = await getQuizAnalytics(range);
    res.status(200).json(data);
  } catch (err) {
    next(err);
  }
};

export const getKnowledgeAnalyticsController = async (req, res, next) => {
  try {
    const range = req.query.range || '30d';
    const data = await getKnowledgeAnalytics(range);
    res.status(200).json(data);
  } catch (err) {
    next(err);
  }
};

export const getRecommendationsAnalyticsController = async (req, res, next) => {
  try {
    const range = req.query.range || '30d';
    const data = await getRecommendationsAnalytics(range);
    res.status(200).json(data);
  } catch (err) {
    next(err);
  }
};

export const getLogs = async (req, res, next) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      category = 'all', 
      search = '', 
      status = 'all',
      sortBy = 'created_at',
      sortOrder = 'desc'
    } = req.query;
    const data = await getAuditLogs({ page, limit, category, search, status, sortBy, sortOrder });
    res.status(200).json(data);
  } catch (err) {
    next(err);
  }
};

export const purgeLogs = async (req, res, next) => {
  try {
    const olderThanDays = parseInt(req.body.olderThanDays) || 30;
    const result = await purgeAuditLogs(olderThanDays);
    res.status(200).json({
      success: true,
      message: `Successfully purged ${result.purgedCount} audit logs older than ${olderThanDays} days.`,
      result
    });
  } catch (err) {
    next(err);
  }
};

export const getSystemHealth = async (req, res) => {
  const memory = process.memoryUsage();
  const dbStatus = isAdminClientConfigured()
    ? 'Supabase PostgreSQL (Connected — service-role)'
    : isSupabaseConfigured()
      ? 'Supabase PostgreSQL (anon only — add SUPABASE_SERVICE_ROLE_KEY for full analytics)'
      : 'Local Resilient Cache';
  res.status(200).json({
    status: 'healthy',
    engine: 'CyberGuard Enterprise Defense Core',
    uptimeSeconds: Math.floor(process.uptime()),
    database: dbStatus,
    memoryUsageMB: {
      rss: Math.round(memory.rss / (1024 * 1024)),
      heapUsed: Math.round(memory.heapUsed / (1024 * 1024)),
      heapTotal: Math.round(memory.heapTotal / (1024 * 1024))
    },
    nodeVersion: process.version,
    timestamp: new Date().toISOString()
  });
};
