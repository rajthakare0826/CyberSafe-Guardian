import { Router } from 'express';
import { 
  adminLogin, 
  adminLogout, 
  getMe, 
  getOverview, 
  getUrlAnalytics, 
  getPasswordAnalyticsController, 
  getQuizAnalyticsController, 
  getKnowledgeAnalyticsController, 
  getRecommendationsAnalyticsController, 
  getLogs, 
  purgeLogs, 
  getSystemHealth 
} from '../controllers/adminController.js';
import { requireAdminAuth } from '../middleware/authMiddleware.js';

const router = Router();

// Public Administrative Authentication Routes
router.post('/login', adminLogin);
router.post('/logout', adminLogout);
router.get('/me', requireAdminAuth, getMe);

// Protected Administrator-Only Analytics Endpoints
router.get('/analytics/overview', requireAdminAuth, getOverview);
router.get('/analytics/url-scans', requireAdminAuth, getUrlAnalytics);
router.get('/analytics/passwords', requireAdminAuth, getPasswordAnalyticsController);
router.get('/analytics/quizzes', requireAdminAuth, getQuizAnalyticsController);
router.get('/analytics/knowledge', requireAdminAuth, getKnowledgeAnalyticsController);
router.get('/analytics/recommendations', requireAdminAuth, getRecommendationsAnalyticsController);

// Protected Audit Logs & System Health
router.get('/logs', requireAdminAuth, getLogs);
router.delete('/logs', requireAdminAuth, purgeLogs);
router.get('/system/health', requireAdminAuth, getSystemHealth);

export default router;
