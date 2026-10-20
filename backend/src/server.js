import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import healthRoutes from './routes/healthRoutes.js';
import quizRoutes from './routes/quizRoutes.js';
import toolRoutes from './routes/toolRoutes.js';
import knowledgeRoutes from './routes/knowledgeRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import telemetryRoutes from './routes/telemetryRoutes.js';
import { notFoundHandler, errorHandler } from './middleware/errorMiddleware.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Security & Parsing Middleware
const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:3000',
  process.env.CLIENT_URL,
  ...(process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',').map(s => s.trim()) : [])
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (e.g. mobile apps, curl, server-to-server)
    if (!origin) return callback(null, true);
    if (
      allowedOrigins.includes(origin) ||
      /\.netlify\.app$/.test(origin) ||
      process.env.NODE_ENV !== 'production'
    ) {
      return callback(null, true);
    }
    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(cookieParser());
app.use(express.json({ limit: '1mb' }));

// Request logging for SOC traceability
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[CyberGuard Audit Log] ${timestamp} | ${req.method} ${req.originalUrl}`);
  next();
});

// REST API Route Mounts
app.use('/api', healthRoutes);
app.use('/api/quiz', quizRoutes);
app.use('/api/tools', toolRoutes);
app.use('/api/knowledge', knowledgeRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/telemetry', telemetryRoutes);

// Error Handling Middleware
app.use(notFoundHandler);
app.use(errorHandler);

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`================================================================`);
  console.log(`🛡️  CYBERGUARD DEFENSE BACKEND LISTENING ON PORT ${PORT}`);
  console.log(`🔗  Health Endpoint: http://localhost:${PORT}/api/health`);
  console.log(`🔐  Admin Authentication: http://localhost:${PORT}/api/admin/login`);
  console.log(`📡  Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`================================================================`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n⚠️  [CyberGuard Server Warning] Port ${PORT} is already in use.`);
    console.error(`An active backend instance is already running on http://localhost:${PORT}`);
    console.error(`If you wish to restart, terminate the existing process on port ${PORT} first.\n`);
  } else {
    console.error('Server error:', err);
  }
});

// Graceful shutdown handling
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
  });
});

export default app;
export { app, server };
