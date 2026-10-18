import { getSupabaseClient, isSupabaseConfigured } from './supabaseClient.js';
import crypto from 'crypto';

// Master canonical question bank with answer keys and defense explanations
const DEFAULT_QUESTIONS = [
  {
    id: 1,
    category: 'Phishing',
    question: 'You receive an urgent email from your "bank" asking you to click a link and verify your password within 24 hours to prevent account suspension. What is the safest response?',
    options: [
      'Click the link immediately to prevent your account from being locked',
      'Reply to the email asking for confirmation from a manager',
      'Navigate directly to your bank\'s known website through a browser bookmark or official app and check your notifications',
      'Forward the email to your friends to see if they received it too'
    ],
    correctOptionIndex: 2,
    points: 10,
    explanation: 'Legitimate financial institutions never mandate instant credential re-verification via unverified email links. Always browse directly to the known official domain.'
  },
  {
    id: 2,
    category: 'Credentials',
    question: 'Which of the following creates the most resilient defense against credential stuffing attacks?',
    options: [
      'Using your pet\'s name with numbers added at the end',
      'Using unique, high-entropy passwords or passphrases for every account, paired with a password manager and Multi-Factor Authentication',
      'Changing your password every 14 days to a slight variation of your previous password',
      'Writing your passwords in a sticky note taped under your keyboard'
    ],
    correctOptionIndex: 1,
    points: 10,
    explanation: 'Credential stuffing relies on reused passwords across multiple websites. Unique credentials and MFA stop credential stuffing even if one service experiences a breach.'
  },
  {
    id: 3,
    category: 'Network Safety',
    question: 'When connecting to an open, public Wi-Fi network at a coffee shop or airport, what critical precaution should you take?',
    options: [
      'Ensure Bluetooth is turned to maximum range',
      'Disable your firewall so you receive stronger network signal',
      'Use an encrypted Virtual Private Network (VPN) and avoid entering sensitive credentials over unencrypted connections',
      'Turn off HTTPS in your web browser settings'
    ],
    correctOptionIndex: 2,
    points: 10,
    explanation: 'Public Wi-Fi networks are vulnerable to Man-in-the-Middle (MitM) eavesdropping and rogue access points. A reputable VPN encrypts your traffic end-to-end.'
  },
  {
    id: 4,
    category: 'Social Engineering',
    question: 'An unknown caller claims to be from "IT Support" and urgently requests your one-time verification SMS code to fix an active security issue on your device. You should:',
    options: [
      'Read the code aloud to help them resolve the emergency',
      'Never share MFA codes with anyone; terminate the call and verify through official, verified organization channels',
      'Ask them what company they work for and share only half the code',
      'Wait 5 minutes before reading the code'
    ],
    correctOptionIndex: 1,
    points: 10,
    explanation: 'MFA one-time passcodes (OTPs) are confidential access keys. Legitimate IT technicians will NEVER ask you to disclose your MFA prompt or OTP.'
  },
  {
    id: 5,
    category: 'Ransomware & Malware',
    question: 'Which practice provides the best recovery mechanism if your workstation is hit by a ransomware attack?',
    options: [
      'Immediately pay the ransom in cryptocurrency',
      'Maintain regular, offline (air-gapped) or immutable backups of your critical data and test restore capabilities',
      'Restart your computer 5 times in safe mode',
      'Rename all your files with a .safe extension'
    ],
    correctOptionIndex: 1,
    points: 10,
    explanation: 'Immutable and offline (3-2-1 backup strategy) backups ensure you can restore system integrity without succumbing to extortion or data loss.'
  },
  {
    id: 6,
    category: 'Patch Management',
    question: 'Why are routine operating system and application security updates critical for cyber defense?',
    options: [
      'They only change the user interface theme',
      'They patch newly discovered vulnerabilities that threat actors actively exploit in the wild',
      'They delete all temporary internet cookies',
      'They prevent physical theft of your laptop'
    ],
    correctOptionIndex: 1,
    points: 10,
    explanation: 'Security advisories and CVE patches close exploitable zero-day and n-day vulnerabilities before automated scanning tools find your unpatched devices.'
  }
];

// In-memory fallback history store
const memorySubmissions = [];

export const getSanitizedQuestions = async () => {
  const supabase = getSupabaseClient();
  
  if (isSupabaseConfigured() && supabase) {
    try {
      const { data, error } = await supabase
        .from('quiz_questions')
        .select('id, category, question, options, points');

      if (!error && data && data.length > 0) {
        return data;
      }
    } catch (err) {
      console.warn('[QuizService] Failed to query Supabase, using local question bank:', err.message);
    }
  }

  // Return questions without leaking correctOptionIndex or explanation
  return DEFAULT_QUESTIONS.map(q => ({
    id: q.id,
    category: q.category,
    question: q.question,
    options: q.options,
    points: q.points
  }));
};

export const submitAndEvaluateQuiz = async (userAnswers, userIdentifier = 'anonymous-client') => {
  let score = 0;
  const totalPoints = DEFAULT_QUESTIONS.reduce((sum, q) => sum + q.points, 0);
  const results = {};
  const breakdown = {};

  for (const q of DEFAULT_QUESTIONS) {
    const userChoice = userAnswers[q.id];
    const isCorrect = userChoice === q.correctOptionIndex;

    if (isCorrect) {
      score += q.points;
      breakdown[q.category] = 100;
    } else {
      breakdown[q.category] = breakdown[q.category] ? breakdown[q.category] : 0;
    }

    results[q.id] = {
      userAnswer: userChoice,
      correctAnswer: q.correctOptionIndex,
      isCorrect,
      explanation: q.explanation
    };
  }

  const percentage = Math.round((score / totalPoints) * 100);
  const submissionId = crypto.randomUUID();
  const timestamp = new Date().toISOString();

  const record = {
    id: submissionId,
    score,
    totalPoints,
    percentage,
    breakdown,
    results,
    timestamp,
    storage: isSupabaseConfigured() ? 'Supabase PostgreSQL' : 'Local Memory Cache'
  };

  // Attempt persisting to Supabase if configured
  const supabase = getSupabaseClient();
  if (isSupabaseConfigured() && supabase) {
    try {
      const { error } = await supabase
        .from('quiz_submissions')
        .insert({
          id: submissionId,
          score,
          total_points: totalPoints,
          percentage,
          breakdown,
          user_identifier: userIdentifier,
          created_at: timestamp
        });
      
      if (error) {
        console.warn('[QuizService] Supabase insert failed, caching locally:', error.message);
      }
    } catch (dbErr) {
      console.warn('[QuizService] Supabase insert exception:', dbErr.message);
    }
  }

  // Always keep in fallback memory list as well
  memorySubmissions.unshift(record);
  if (memorySubmissions.length > 50) memorySubmissions.pop();

  return record;
};

export const getSubmissionsHistory = async () => {
  const supabase = getSupabaseClient();
  if (isSupabaseConfigured() && supabase) {
    try {
      const { data, error } = await supabase
        .from('quiz_submissions')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20);

      if (!error && data) {
        return data.map(item => ({
          id: item.id,
          score: item.score,
          totalPoints: item.total_points,
          percentage: item.percentage,
          breakdown: item.breakdown,
          timestamp: item.created_at,
          storage: 'Supabase PostgreSQL'
        }));
      }
    } catch (e) {
      console.warn('[QuizService] Supabase query exception:', e.message);
    }
  }

  return memorySubmissions;
};
