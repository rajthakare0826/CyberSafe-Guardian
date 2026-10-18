-- ==============================================================================
-- CyberSafe Guardian — Supabase PostgreSQL Database Schema
-- Migration 001: Initial Architecture, Tables, RLS, Indexes, and Seed Data
-- ==============================================================================

-- Enable UUID extension if not already available
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------------------------
-- 1. Table: quiz_questions
-- Stores validated cyber threat readiness questions
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS quiz_questions (
    id SERIAL PRIMARY KEY,
    category VARCHAR(64) NOT NULL,
    question TEXT NOT NULL,
    options JSONB NOT NULL, -- Array of string options
    correct_option_index INTEGER NOT NULL,
    points INTEGER NOT NULL DEFAULT 10,
    explanation TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for category filtering
CREATE INDEX IF NOT EXISTS idx_quiz_questions_category ON quiz_questions(category);

-- ------------------------------------------------------------------------------
-- 2. Table: quiz_submissions
-- Stores assessment attempts and defensive scoring telemetry
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS quiz_submissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    score INTEGER NOT NULL,
    total_points INTEGER NOT NULL,
    percentage INTEGER NOT NULL,
    breakdown JSONB NOT NULL DEFAULT '{}'::jsonb,
    user_identifier VARCHAR(128) DEFAULT 'anonymous-session',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for chronological queries
CREATE INDEX IF NOT EXISTS idx_quiz_submissions_created_at ON quiz_submissions(created_at DESC);

-- ------------------------------------------------------------------------------
-- 3. Row Level Security (RLS) Policies
-- Enforce least privilege database access
-- ------------------------------------------------------------------------------
ALTER TABLE quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_submissions ENABLE ROW LEVEL SECURITY;

-- Allow public read access to quiz questions (for test taking)
CREATE POLICY "Allow public read access to quiz questions"
    ON quiz_questions
    FOR SELECT
    TO anon, authenticated
    USING (true);

-- Allow public submission of quiz results
CREATE POLICY "Allow anonymous quiz submission"
    ON quiz_submissions
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (true);

-- Allow users to read recent quiz submissions
CREATE POLICY "Allow public read access to quiz submissions"
    ON quiz_submissions
    FOR SELECT
    TO anon, authenticated
    USING (true);

-- ------------------------------------------------------------------------------
-- 4. Initial Seed Data: Cyber Threat Readiness Assessment Bank
-- ------------------------------------------------------------------------------
INSERT INTO quiz_questions (category, question, options, correct_option_index, points, explanation)
VALUES
(
    'Phishing',
    'You receive an urgent email from your "bank" asking you to click a link and verify your password within 24 hours to prevent account suspension. What is the safest response?',
    '["Click the link immediately to prevent your account from being locked", "Reply to the email asking for confirmation from a manager", "Navigate directly to your bank''s known website through a browser bookmark or official app and check your notifications", "Forward the email to your friends to see if they received it too"]'::jsonb,
    2,
    10,
    'Legitimate financial institutions never mandate instant credential re-verification via unverified email links. Always browse directly to the known official domain.'
),
(
    'Credentials',
    'Which of the following creates the most resilient defense against credential stuffing attacks?',
    '["Using your pet''s name with numbers added at the end", "Using unique, high-entropy passwords or passphrases for every account, paired with a password manager and Multi-Factor Authentication", "Changing your password every 14 days to a slight variation of your previous password", "Writing your passwords in a sticky note taped under your keyboard"]'::jsonb,
    1,
    10,
    'Credential stuffing relies on reused passwords across multiple websites. Unique credentials and MFA stop credential stuffing even if one service experiences a breach.'
),
(
    'Network Safety',
    'When connecting to an open, public Wi-Fi network at a coffee shop or airport, what critical precaution should you take?',
    '["Ensure Bluetooth is turned to maximum range", "Disable your firewall so you receive stronger network signal", "Use an encrypted Virtual Private Network (VPN) and avoid entering sensitive credentials over unencrypted connections", "Turn off HTTPS in your web browser settings"]'::jsonb,
    2,
    10,
    'Public Wi-Fi networks are vulnerable to Man-in-the-Middle (MitM) eavesdropping and rogue access points. A reputable VPN encrypts your traffic end-to-end.'
),
(
    'Social Engineering',
    'An unknown caller claims to be from "IT Support" and urgently requests your one-time verification SMS code to fix an active security issue on your device. You should:',
    '["Read the code aloud to help them resolve the emergency", "Never share MFA codes with anyone; terminate the call and verify through official, verified organization channels", "Ask them what company they work for and share only half the code", "Wait 5 minutes before reading the code"]'::jsonb,
    1,
    10,
    'MFA one-time passcodes (OTPs) are confidential access keys. Legitimate IT technicians will NEVER ask you to disclose your MFA prompt or OTP.'
),
(
    'Ransomware & Malware',
    'Which practice provides the best recovery mechanism if your workstation is hit by a ransomware attack?',
    '["Immediately pay the ransom in cryptocurrency", "Maintain regular, offline (air-gapped) or immutable backups of your critical data and test restore capabilities", "Restart your computer 5 times in safe mode", "Rename all your files with a .safe extension"]'::jsonb,
    1,
    10,
    'Immutable and offline (3-2-1 backup strategy) backups ensure you can restore system integrity without succumbing to extortion or data loss.'
),
(
    'Patch Management',
    'Why are routine operating system and application security updates critical for cyber defense?',
    '["They only change the user interface theme", "They patch newly discovered vulnerabilities that threat actors actively exploit in the wild", "They delete all temporary internet cookies", "They prevent physical theft of your laptop"]'::jsonb,
    1,
    10,
    'Security advisories and CVE patches close exploitable zero-day and n-day vulnerabilities before automated scanning tools find your unpatched devices.'
)
ON CONFLICT DO NOTHING;
