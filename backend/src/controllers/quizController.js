import { 
  getSanitizedQuestions, 
  submitAndEvaluateQuiz, 
  getSubmissionsHistory 
} from '../services/quizService.js';
import { recordTelemetryEvent } from '../services/analyticsService.js';

export const getQuestions = async (req, res, next) => {
  try {
    const questions = await getSanitizedQuestions();
    res.status(200).json(questions);
  } catch (err) {
    next(err);
  }
};

export const submitQuiz = async (req, res, next) => {
  try {
    const { answers, userIdentifier } = req.body;
    const result = await submitAndEvaluateQuiz(answers, userIdentifier);

    // Record quiz submission telemetry event
    recordTelemetryEvent({
      event_category: 'quiz_submission',
      feature_used: 'Threat Readiness Quiz',
      sanitized_result: `score_${result.percentage}`,
      status: result.percentage >= 80 ? 'success' : result.percentage >= 50 ? 'warning' : 'danger',
      metadata: {
        score: result.score,
        totalPoints: result.totalPoints,
        percentage: result.percentage,
        breakdown: result.breakdown
      },
      session_id: userIdentifier || 'anonymous-session'
    }).catch(e => console.warn('[Telemetry] Error logging quiz:', e.message));

    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};

export const getHistory = async (req, res, next) => {
  try {
    const history = await getSubmissionsHistory();
    res.status(200).json(history);
  } catch (err) {
    next(err);
  }
};
