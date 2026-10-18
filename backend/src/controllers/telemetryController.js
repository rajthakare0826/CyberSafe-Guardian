import { recordTelemetryEvent } from '../services/analyticsService.js';

export const logEvent = async (req, res, next) => {
  try {
    const { event_category, feature_used, sanitized_result, status, metadata, session_id } = req.body;

    if (!event_category || !feature_used || !sanitized_result) {
      return res.status(400).json({
        success: false,
        message: 'Invalid telemetry payload: event_category, feature_used, and sanitized_result are required.'
      });
    }

    const entry = await recordTelemetryEvent({
      event_category,
      feature_used,
      sanitized_result,
      status: status || 'info',
      metadata: metadata || {},
      session_id: session_id || 'anonymous-session'
    });

    res.status(201).json({
      success: true,
      logged: Boolean(entry)
    });
  } catch (err) {
    next(err);
  }
};
