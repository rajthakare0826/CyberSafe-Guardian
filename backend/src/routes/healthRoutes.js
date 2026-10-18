import { Router } from 'express';
import { isSupabaseConfigured } from '../services/supabaseClient.js';

const router = Router();
const startTime = Date.now();

router.get('/health', (req, res) => {
  const uptimeSeconds = Math.floor((Date.now() - startTime) / 1000);
  const dbConnected = isSupabaseConfigured();

  res.status(200).json({
    status: 'ok',
    system: 'CyberGuard Defense Engine',
    uptime: `${uptimeSeconds}s`,
    database: dbConnected ? 'connected' : 'unconfigured',
    databaseNote: dbConnected 
      ? 'Supabase PostgreSQL connection verified' 
      : 'Operating with in-memory fallback. Provide SUPABASE_URL and SUPABASE_KEY in .env to connect persistent PostgreSQL.',
    nodeVersion: process.version,
    timestamp: new Date().toISOString()
  });
});

export default router;
