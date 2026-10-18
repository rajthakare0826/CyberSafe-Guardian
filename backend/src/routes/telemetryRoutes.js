import { Router } from 'express';
import { logEvent } from '../controllers/telemetryController.js';

const router = Router();

// Anonymous, privacy-conscious event logging endpoint
router.post('/event', logEvent);

export default router;
