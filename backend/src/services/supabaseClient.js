import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY || process.env.SUPABASE_ANON_KEY;

let supabase = null;
let isConfigured = false;

if (supabaseUrl && supabaseKey && !supabaseUrl.includes('placeholder')) {
  try {
    supabase = createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
    isConfigured = true;
    console.log('[CyberSafe Database] Supabase client initialized successfully.');
  } catch (err) {
    console.warn('[CyberSafe Database] Failed to initialize Supabase client:', err.message);
  }
} else {
  console.log('[CyberSafe Database] No live Supabase credentials detected in environment.');
  console.log('[CyberSafe Database] Operating in resilient fallback mode (in-memory store).');
}

export const getSupabaseClient = () => supabase;
export const isSupabaseConfigured = () => isConfigured;
