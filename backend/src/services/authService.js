import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || 'cyberguard_default_session_secret_change_in_prod';
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'Admin';
const TOKEN_EXPIRY = '2h';

// In-memory rate limiting map: ip -> { count: number, lockedUntil: number | null }
const loginAttempts = new Map();
const MAX_ATTEMPTS = 5;
const LOCKOUT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes

export const isAuthConfigured = () => {
  const hash = process.env.ADMIN_PASSWORD_HASH;
  return Boolean(hash && hash.trim().length > 10);
};

export const verifyAdminCredentials = async (username, password, clientIp = '127.0.0.1') => {
  const now = Date.now();
  const attemptInfo = loginAttempts.get(clientIp) || { count: 0, lockedUntil: null };

  // Check if IP is currently locked out
  if (attemptInfo.lockedUntil && attemptInfo.lockedUntil > now) {
    const remainingMinutes = Math.ceil((attemptInfo.lockedUntil - now) / 60000);
    return {
      success: false,
      status: 429,
      message: `Too many failed administrative attempts. Access temporarily locked for ${remainingMinutes} minute(s).`
    };
  }

  // Reset lockout if window expired
  if (attemptInfo.lockedUntil && attemptInfo.lockedUntil <= now) {
    attemptInfo.count = 0;
    attemptInfo.lockedUntil = null;
  }

  // Check if administrator hash is configured
  const configuredHash = process.env.ADMIN_PASSWORD_HASH;
  if (!configuredHash) {
    return {
      success: false,
      status: 503,
      message: 'Admin access is unconfigured. Set ADMIN_PASSWORD_HASH in backend/.env using: npm run hash-password.'
    };
  }

  // Verify username (case-insensitive)
  if (!username || username.trim().toLowerCase() !== ADMIN_USERNAME.toLowerCase()) {
    return handleFailedAttempt(clientIp, attemptInfo);
  }

  // Verify password via bcrypt against stored hash
  const passwordMatch = await bcrypt.compare(password || '', configuredHash);
  if (!passwordMatch) {
    return handleFailedAttempt(clientIp, attemptInfo);
  }

  // Successful authentication: clear rate limiter
  loginAttempts.delete(clientIp);

  // Sign HTTP-only JWT token
  const token = jwt.sign(
    {
      sub: username,
      role: 'admin',
      iss: 'CyberGuard-Auth-Service',
      timestamp: Date.now()
    },
    JWT_SECRET,
    { expiresIn: TOKEN_EXPIRY }
  );

  return {
    success: true,
    token,
    user: {
      username: ADMIN_USERNAME,
      role: 'admin'
    }
  };
};

const handleFailedAttempt = (clientIp, attemptInfo) => {
  attemptInfo.count += 1;
  const now = Date.now();

  if (attemptInfo.count >= MAX_ATTEMPTS) {
    attemptInfo.lockedUntil = now + LOCKOUT_WINDOW_MS;
    loginAttempts.set(clientIp, attemptInfo);
    return {
      success: false,
      status: 429,
      message: 'Too many failed administrative attempts. Access locked for 15 minutes.'
    };
  }

  loginAttempts.set(clientIp, attemptInfo);
  const remaining = MAX_ATTEMPTS - attemptInfo.count;
  return {
    success: false,
    status: 401,
    message: `Invalid administrative credentials. (${remaining} attempt${remaining !== 1 ? 's' : ''} remaining)`
  };
};

export const verifyAdminToken = (token) => {
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded && decoded.role === 'admin') {
      return decoded;
    }
    return null;
  } catch (err) {
    return null;
  }
};
