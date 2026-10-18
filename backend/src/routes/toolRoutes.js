import { Router } from 'express';
import { analyzeUrl } from '../controllers/toolController.js';
import { validateUrlInput } from '../middleware/validationMiddleware.js';

const router = Router();

router.post('/analyze-url', validateUrlInput, analyzeUrl);

export default router;
