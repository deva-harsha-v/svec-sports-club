import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'placeholder-anon-key';

export const isSupabaseConfigured = Boolean(
  import.meta.env.VITE_SUPABASE_URL && 
  import.meta.env.VITE_SUPABASE_ANON_KEY && 
  !import.meta.env.VITE_SUPABASE_URL.includes('placeholder') &&
  import.meta.env.VITE_SUPABASE_URL.startsWith('http')
);

const noopFetch: typeof fetch = async (_input, init) => {
  const headers = new Headers(init?.headers);
  const accept = headers.get('Accept') || '';
  const isSingleObject = accept.includes('application/vnd.pgrst.object+json');
  return new Response(JSON.stringify(isSingleObject ? null : []), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
};

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: typeof window !== 'undefined' ? window.sessionStorage : undefined,
    autoRefreshToken: isSupabaseConfigured,
    persistSession: isSupabaseConfigured,
    detectSessionInUrl: isSupabaseConfigured,
  },
  ...(isSupabaseConfigured ? {} : { global: { fetch: noopFetch } }),
});

