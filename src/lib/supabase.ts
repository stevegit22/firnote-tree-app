import { createClient } from '@supabase/supabase-js';

const DEFAULT_SUPABASE_URL = 'https://qnsecoqwussmdaufsyfs.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = 'sb_publishable_Y_oWgrLFm6hXX2zr206s4w_OgkotrWH';

export const SUPABASE_URL =
  (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || DEFAULT_SUPABASE_URL;

export const SUPABASE_ANON_KEY =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ||
  DEFAULT_SUPABASE_ANON_KEY;

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
  realtime: {
    params: {
      eventsPerSecond: 5,
    },
  },
});

export interface SupabaseTreeRow {
  id: string;
  owner_id: string | null;
  owner_email: string | null;
  planted_for: string | null;
  title: string;
  message: string | null;
  species: string | null;
  location: string | null;
  image_url: string | null;
  is_public: boolean | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
}

export interface SupabaseDedicationRow {
  id: string;
  tree_id: string;
  author_id: string | null;
  author_name: string | null;
  message: string | null;
  created_at: string;
}

export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

export async function testConnection(): Promise<boolean> {
  try {
    const { error } = await supabase.from('trees').select('id').limit(1);
    return !error;
  } catch {
    return false;
  }
}
