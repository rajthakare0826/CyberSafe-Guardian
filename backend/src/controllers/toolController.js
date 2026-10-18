import { analyzeUrlSyntax } from '../services/urlService.js';
import { recordTelemetryEvent } from '../services/analyticsService.js';

export const analyzeUrl = async (req, res, next) => {
  try {
    const { url } = req.body;
    const report = analyzeUrlSyntax(url);

    // Record privacy-safe telemetry event (sanitized indicators only, NO raw URL or parameters stored)
    const sanitizedClassification = report.classification.toLowerCase().replace(' ', '_');
    const status = report.classification === 'HIGH RISK' ? 'danger' : report.classification === 'MODERATE RISK' ? 'warning' : 'success';
    
    recordTelemetryEvent({
      event_category: 'url_scan',
      feature_used: 'Suspicious Link Scanner',
      sanitized_result: sanitizedClassification,
      status,
      metadata: {
        riskScore: report.riskScore,
        indicatorsCount: report.findings.length,
        detectedIndicators: report.findings.map(f => f.indicator)
      },
      session_id: req.cookies?.cybersafe_session_id || 'anonymous-session'
    }).catch(e => console.warn('[Telemetry] Error logging scan:', e.message));

    res.status(200).json(report);
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};
