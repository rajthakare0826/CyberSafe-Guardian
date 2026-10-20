import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;

// Anon/publishable key — used for public-facing operations (quiz, telemetry inserts)
const supabaseAnonKey = process.env.SUPABASE_KEY || process.env.SUPABASE_ANON_KEY;

// Service role key — required for admin analytics (SELECT/DELETE on audit_logs via RLS)
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

let supabase = null;           // anon client (public inserts)
let supabaseAdmin = null;      // service-role client (admin reads/deletes)
let isConfigured = false;

const urlValid = supabaseUrl &&
  !supabaseUrl.includes('placeholder') &&
  supabaseUrl.startsWith('https://') &&
  supabaseUrl.includes('.supabase.co');

if (urlValid && supabaseAnonKey) {
  try {
    supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    isConfigured = true;
    console.log('[CyberSafe Database] Supabase anon client initialized (public inserts enabled).');
  } catch (err) {
    console.warn('[CyberSafe Database] Failed to initialize Supabase anon client:', err.message);
  }
} else {
  console.log('[CyberSafe Database] No live Supabase credentials detected in environment.');
  console.log('[CyberSafe Database] Operating in resilient fallback mode (in-memory store).');
}

// Service-role client: only initialized if key is provided and not a placeholder
if (urlValid && supabaseServiceRoleKey && !supabaseServiceRoleKey.includes('your_service_role')) {
  try {
    supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    console.log('[CyberSafe Database] Supabase service-role client initialized (admin analytics enabled).');
  } catch (err) {
    console.warn('[CyberSafe Database] Failed to initialize Supabase admin client:', err.message);
  }
} else if (isConfigured) {
  console.log('[CyberSafe Database] SUPABASE_SERVICE_ROLE_KEY not set — admin analytics will use in-memory store.');
  console.log('[CyberSafe Database] Get your service role key from: Supabase Dashboard > Project Settings > API');
}

/**
 * Returns the anon Supabase client (for public inserts: quiz, telemetry).
 */
export const getSupabaseClient = () => supabase;

/**
 * Returns the service-role Supabase client (for admin reads/deletes on audit_logs).
 * Falls back to the anon client if service-role is not configured.
 */
export const getSupabaseAdminClient = () => supabaseAdmin || supabase;

export const isSupabaseConfigured = () => isConfigured;
export const isAdminClientConfigured = () => Boolean(supabaseAdmin);
