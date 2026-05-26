/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { createClient } from '@supabase/supabase-js';
import { Database } from './types';

// Retrieve values from Vite environment variables
const supabaseUrl = (import.meta as any).env.VITE_SUPABASE_URL || 'https://lvmxxraxenldtwsgscxv.supabase.co';
// Provide a safe placeholder token if VITE_SUPABASE_ANON_KEY is missing, to prevent client initialization crashes.
const supabaseAnonKey = (import.meta as any).env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx2bXh4cmF4ZW5sZHR3c2dzY3h2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE2ODU0OTEwMDB9.placeholder_token';

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);

export const isSupabaseConfigured = () => {
  return !!(import.meta as any).env.VITE_SUPABASE_URL && !!(import.meta as any).env.VITE_SUPABASE_ANON_KEY;
};
