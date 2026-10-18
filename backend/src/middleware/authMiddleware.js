import { verifyAdminToken } from '../services/authService.js';

export const requireAdminAuth = (req, res, next) => {
  // 1. Check HTTP-only cookie
  let token = req.cookies?.cybersafe_admin_token;

  // 2. Fallback to Authorization: Bearer header
  if (!token && req.headers.authorization) {
    const parts = req.headers.authorization.split(' ');
    if (parts.length === 2 && parts[0] === 'Bearer') {
      token = parts[1];
    }
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Administrative authorization required. No valid session token present.'
    });
  }

  const payload = verifyAdminToken(token);
  if (!payload) {
    return res.status(401).json({
      success: false,
      message: 'Administrative session expired or invalid. Please re-authenticate.'
    });
  }

  req.admin = payload;
  next();
};
