import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Hardcoded fallback so the app connects to Supabase even when built as a
// single HTML file (where env vars aren't available at runtime).
// These are PUBLIC/publishable keys — safe to expose in client code because
// Row-Level Security (RLS) protects the data on the Supabase side.
const HARDCODED_URL = 'https://winbhigwipazxdtfdtne.supabase.co';
const HARDCODED_KEY = 'sb_publishable_CtxI5mUB9H-4Ud24ahK89A_UG00i0mc';

const envUrl =
  (import.meta.env.VITE_SUPABASE_URL as string | undefined) ||
  (import.meta.env.NEXT_PUBLIC_SUPABASE_URL as string | undefined);

const envKey =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ||
  (import.meta.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY as string | undefined) ||
  (import.meta.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string | undefined);

const url = envUrl || HARDCODED_URL;
const anonKey = envKey || HARDCODED_KEY;

export const isSupabaseConfigured = Boolean(url && anonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url!, anonKey!, {
      auth: { persistSession: true, autoRefreshToken: true },
    })
  : null;

/** Database row shapes that match the SQL migration. */
export interface DbUser {
  id: string;
  role: string;
  category: string | null;
  name: string;
  email: string;
  password: string;
  age: number | null;
  location: string | null;
  address: string | null;
  blood_group: string | null;
  height: number | null;
  weight: number | null;
  bmi: number | null;
  availability: string | null;
  phone: string | null;
  occupation: string | null;
  bio: string | null;
  created_at: string;
  checklist: any | null;
  photo: string | null;
  photo2: string | null;
  date_of_form: string | null;
  chosen_id: string | null;
  chosen_at: string | null;
}
