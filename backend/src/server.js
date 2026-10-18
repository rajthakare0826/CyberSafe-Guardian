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
app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:3000'
  ],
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

const server = app.listen(PORT, () => {
  console.log(`================================================================`);
  console.log(`🛡️  CYBERGUARD DEFENSE BACKEND LISTENING ON PORT ${PORT}`);
  console.log(`🔗  Health Endpoint: http://localhost:${PORT}/api/health`);
  console.log(`🔐  Admin Authentication: http://localhost:${PORT}/api/admin/login`);
  console.log(`📡  Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`================================================================`);
});

// Graceful shutdown handling
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
  });
});
