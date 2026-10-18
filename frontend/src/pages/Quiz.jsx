import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  HelpCircle, 
  CheckCircle2, 
  XCircle, 
  ArrowRight, 
  ArrowLeft, 
  RefreshCw, 
  Compass, 
  Activity, 
  Terminal,
  AlertTriangle
} from 'lucide-react';
import { fetchQuizQuestions, submitQuizAnswers } from '../services/api';

export default function Quiz({ setActivePage, onQuizCompleted }) {
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadQuestions();
  }, []);

  const loadQuestions = async () => {
    setLoading(true);
    try {
      const qList = await fetchQuizQuestions();
      setQuestions(qList);
    } catch (e) {
      console.error('Failed to load quiz:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOption = (questionId, optionIndex) => {
    if (submitted) return;
    setSelectedAnswers(prev => ({
      ...prev,
      [questionId]: optionIndex
    }));
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const payload = {
        answers: selectedAnswers,
        timestamp: new Date().toISOString()
      };
      const res = await submitQuizAnswers(payload);
      setResults(res);
      setSubmitted(true);
      if (onQuizCompleted) {
        onQuizCompleted(res);
      }
    } catch (err) {
      console.error('Error submitting quiz:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRestart = () => {
    setSelectedAnswers({});
    setSubmitted(false);
    setResults(null);
    setCurrentIndex(0);
  };

  if (loading) {
    return (
      <div className="container" style={{ textAlign: 'center', padding: '5rem 0' }}>
        <RefreshCw size={36} color="var(--color-cyan)" className="animate-pulse-subtle" style={{ margin: '0 auto 1rem auto' }} />
        <div style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>
          INITIALIZING CYBER READINESS ASSESSMENT ENGINE...
        </div>
      </div>
    );
  }

  const currentQ = questions[currentIndex];
  const totalQuestions = questions.length;
  const answeredCount = Object.keys(selectedAnswers).length;

  return (
    <div className="container">
      {/* Module Header */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.45rem',
          padding: '0.2rem 0.6rem',
          backgroundColor: 'rgba(181, 128, 255, 0.08)',
          border: '1px solid rgba(181, 128, 255, 0.25)',
          borderRadius: 'var(--radius-sm)',
          fontSize: '0.75rem',
          fontWeight: 500,
          color: '#b580ff',
          marginBottom: '0.65rem'
        }}>
          <ShieldCheck size={13} />
          <span>Threat Readiness Assessment</span>
        </div>
        <h1 style={{ fontSize: '1.875rem', fontWeight: 600, marginBottom: '0.4rem', letterSpacing: '-0.02em' }}>
          Cyber Threat Readiness Assessment
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', maxWidth: '780px', lineHeight: 1.6 }}>
          Test your defensive instincts against real-world attack vectors including credential theft, spear-phishing, social engineering, and rogue network interception.
        </p>
      </div>

      {!submitted ? (
        <div>
          {/* Assessment Progress Header */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '0.75rem',
            fontSize: '0.85rem'
          }}>
            <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
              Question {currentIndex + 1} of {totalQuestions}
            </span>
            <span style={{ color: 'var(--color-cyan)', fontWeight: 500, fontFamily: 'var(--font-mono)' }}>
              {answeredCount} of {totalQuestions} answered
            </span>
          </div>

          {/* Progress bar */}
          <div style={{
            width: '100%',
            height: '4px',
            backgroundColor: 'var(--border-color)',
            borderRadius: '2px',
            marginBottom: '2rem',
            overflow: 'hidden'
          }}>
            <div style={{
              width: `${((currentIndex + 1) / totalQuestions) * 100}%`,
              height: '100%',
              backgroundColor: 'var(--color-primary)',
              transition: 'width 0.3s ease'
            }} />
          </div>

          {/* Question Card */}
          {currentQ && (
            <div className="card" style={{ marginBottom: '2rem' }}>
              <div style={{ marginBottom: '1rem' }}>
                <span className="badge badge-cyan" style={{ marginBottom: '0.75rem' }}>
                  {currentQ.category || 'Security Defense'}
                </span>
                <h2 style={{ fontSize: '1.2rem', fontWeight: 600, lineHeight: 1.5, color: 'var(--text-primary)' }}>
                  {currentQ.question}
                </h2>
              </div>

              {/* Options list */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1.5rem' }}>
                {currentQ.options.map((opt, optIdx) => {
                  const isSelected = selectedAnswers[currentQ.id] === optIdx;
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => handleSelectOption(currentQ.id, optIdx)}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '1rem',
                        padding: '1rem 1.25rem',
                        textAlign: 'left',
                        backgroundColor: isSelected ? 'rgba(0, 245, 160, 0.08)' : 'var(--bg-secondary)',
                        border: '1px solid',
                        borderColor: isSelected ? 'var(--color-primary)' : 'var(--border-color)',
                        borderRadius: 'var(--radius-sm)',
                        color: isSelected ? 'var(--color-primary)' : 'var(--text-primary)',
                        transition: 'all 0.15s ease',
                        cursor: 'pointer'
                      }}
                    >
                      <span style={{
                        width: '1.5rem',
                        height: '1.5rem',
                        borderRadius: '50%',
                        border: '1px solid',
                        borderColor: isSelected ? 'var(--color-primary)' : 'var(--text-secondary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.75rem',
                        fontFamily: 'var(--font-mono)',
                        fontWeight: 700,
                        flexShrink: 0,
                        backgroundColor: isSelected ? 'var(--color-primary)' : 'transparent',
                        color: isSelected ? '#05080D' : 'var(--text-secondary)'
                      }}>
                        {String.fromCharCode(65 + optIdx)}
                      </span>
                      <span style={{ fontSize: '0.925rem', lineHeight: 1.5, flex: 1 }}>
                        {opt}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Navigation & Controls */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginTop: '2rem',
                paddingTop: '1.5rem',
                borderTop: '1px solid var(--border-color)',
                flexWrap: 'wrap',
                gap: '1rem'
              }}>
                <button
                  className="btn btn-secondary"
                  disabled={currentIndex === 0}
                  onClick={() => setCurrentIndex(prev => Math.max(prev - 1, 0))}
                >
                  <ArrowLeft size={16} />
                  <span>Previous</span>
                </button>

                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  {currentIndex < totalQuestions - 1 ? (
                    <button
                      className="btn btn-secondary"
                      onClick={() => setCurrentIndex(prev => Math.min(prev + 1, totalQuestions - 1))}
                    >
                      <span>Next Question</span>
                      <ArrowRight size={16} />
                    </button>
                  ) : (
                    <button
                      className="btn btn-primary"
                      disabled={submitting || answeredCount === 0}
                      onClick={handleSubmit}
                    >
                      <ShieldCheck size={16} />
                      <span>{submitting ? 'Evaluating...' : 'Submit Assessment'}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Results View */
        <div>
          {/* Result Card */}
          <div className="card" style={{ marginBottom: '2rem', borderLeft: `4px solid ${results?.percentage >= 80 ? 'var(--color-primary)' : results?.percentage >= 50 ? 'var(--color-warning)' : 'var(--color-danger)'}` }}>
            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1.5rem',
              marginBottom: '1.5rem',
              paddingBottom: '1.5rem',
              borderBottom: '1px solid var(--border-color)'
            }}>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                  Assessment Outcome
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.35rem' }}>
                  <div style={{ fontSize: '2.5rem', fontWeight: 700, fontFamily: 'var(--font-mono)', color: results?.percentage >= 80 ? 'var(--color-primary)' : results?.percentage >= 50 ? 'var(--color-warning)' : 'var(--color-danger)' }}>
                    {results?.percentage}%
                  </div>
                  <div>
                    <span className={`badge ${results?.percentage >= 80 ? 'badge-green' : results?.percentage >= 50 ? 'badge-warning' : 'badge-danger'}`} style={{ fontSize: '0.85rem' }}>
                      {results?.percentage >= 80 ? 'Defense Ready' : results?.percentage >= 50 ? 'Moderate Readiness' : 'Hardening Needed'}
                    </span>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                      Earned {results?.score} of {results?.totalPoints} possible points
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <button
                  className="btn btn-secondary"
                  onClick={handleRestart}
                >
                  <RefreshCw size={14} />
                  <span>Retake Assessment</span>
                </button>
                <button
                  className="btn btn-primary"
                  onClick={() => setActivePage('recommendations')}
                >
                  <Compass size={14} />
                  <span>View Adaptive Guidance</span>
                </button>
              </div>
            </div>

            {/* Answer Explanations Review */}
            <div>
              <h3 style={{
                fontSize: '1.05rem',
                fontWeight: 600,
                color: 'var(--text-primary)',
                marginBottom: '1rem'
              }}>
                Technical Debrief & Answer Explanations
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {questions.map((q, idx) => {
                  const detail = results?.results?.[q.id];
                  const isCorrect = detail?.isCorrect;
                  return (
                    <div
                      key={q.id}
                      style={{
                        padding: '1.25rem',
                        backgroundColor: 'var(--bg-secondary)',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid',
                        borderColor: isCorrect ? 'rgba(0, 245, 160, 0.25)' : 'rgba(255, 77, 109, 0.25)'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', marginBottom: '0.75rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                            Q{idx + 1}.
                          </span>
                          <span className="badge badge-neutral" style={{ fontSize: '0.7rem' }}>
                            {q.category}
                          </span>
                        </div>
                        <span className={`badge ${isCorrect ? 'badge-green' : 'badge-danger'}`}>
                          {isCorrect ? 'Correct (+10 pts)' : 'Incorrect (0 pts)'}
                        </span>
                      </div>

                      <div style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.75rem' }}>
                        {q.question}
                      </div>

                      {/* Display Selected Option */}
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                        <strong>Your Selection:</strong> {detail?.userAnswer !== undefined ? q.options[detail.userAnswer] : 'No answer provided'}
                      </div>

                      {!isCorrect && detail?.correctAnswer !== undefined && (
                        <div style={{ fontSize: '0.85rem', color: 'var(--color-primary)', marginBottom: '0.75rem' }}>
                          <strong>Correct Countermeasure:</strong> {q.options[detail.correctAnswer]}
                        </div>
                      )}

                      {/* Explanation Box */}
                      {detail?.explanation && (
                        <div style={{
                          marginTop: '0.75rem',
                          padding: '0.75rem',
                          backgroundColor: 'var(--bg-elevated)',
                          borderRadius: 'var(--radius-sm)',
                          fontSize: '0.825rem',
                          color: 'var(--text-secondary)',
                          borderLeft: '3px solid var(--color-cyan)',
                          lineHeight: 1.5
                        }}>
                          <strong style={{ color: 'var(--color-cyan)' }}>Defense Rationale:</strong> {detail.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
