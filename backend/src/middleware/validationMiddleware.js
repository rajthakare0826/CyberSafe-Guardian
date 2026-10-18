/**
 * Input Validation Middleware
 * Enforces sanitization and data validation on all incoming REST requests.
 */

export const validateUrlInput = (req, res, next) => {
  const { url } = req.body;
  if (!url || typeof url !== 'string' || url.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed: A valid non-empty "url" string is required.'
    });
  }

  if (url.length > 2048) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed: Target URL exceeds maximum length of 2048 characters.'
    });
  }

  req.body.url = url.trim();
  next();
};

export const validateQuizSubmission = (req, res, next) => {
  const { answers } = req.body;
  if (!answers || typeof answers !== 'object' || Array.isArray(answers)) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed: An "answers" key-value mapping object is required.'
    });
  }

  next();
};
