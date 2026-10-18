-- ==============================================================================
-- CyberGuard — Supabase PostgreSQL Database Schema
-- Migration 002: Privacy-Conscious Telemetry & Audit Logs
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. Table: audit_logs
-- Stores sanitized, privacy-safe application telemetry events.
-- Strictly prohibits raw passwords, full browsing URLs, or personal identity data.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_category VARCHAR(64) NOT NULL, -- 'url_scan', 'password_audit', 'quiz_submission', 'knowledge_activity', 'recommendation_view', 'system_event'
    feature_used VARCHAR(64) NOT NULL,
    sanitized_result VARCHAR(128) NOT NULL, -- e.g. 'low_risk', 'high_risk', 'strong', 'weak', 'score_83'
    status VARCHAR(32) NOT NULL DEFAULT 'info', -- 'success', 'warning', 'danger', 'info'
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb, -- Aggregate tags, e.g. indicators list, category tags
    session_id VARCHAR(128) DEFAULT 'anonymous-session',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for time-series filtering and category aggregations
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_category ON audit_logs(event_category);
CREATE INDEX IF NOT EXISTS idx_audit_logs_feature ON audit_logs(feature_used);

-- ------------------------------------------------------------------------------
-- 2. Row Level Security (RLS) Policies
-- ------------------------------------------------------------------------------
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Allow public insertion of anonymous aggregate events
CREATE POLICY "Allow public insert of telemetry events"
    ON audit_logs
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (true);

-- Restrict read and delete access to service-role / authenticated admin
-- (Admin API queries database server-side)
CREATE POLICY "Allow service role read access to audit logs"
    ON audit_logs
    FOR SELECT
    TO service_role
    USING (true);

CREATE POLICY "Allow service role delete access to audit logs"
    ON audit_logs
    FOR DELETE
    TO service_role
    USING (true);
