import { Router } from 'express';
import { getQuestions, submitQuiz, getHistory } from '../controllers/quizController.js';
import { validateQuizSubmission } from '../middleware/validationMiddleware.js';

const router = Router();

router.get('/questions', getQuestions);
router.post('/submit', validateQuizSubmission, submitQuiz);
router.get('/history', getHistory);

export default router;
