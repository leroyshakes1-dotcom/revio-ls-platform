import { createClient } from '@supabase/supabase-js';
import { createServerClient } from '@supabase/ssr';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

export const supabase = createClient(supabaseUrl, anonKey);

export const getAdminSupabase = () => {
  const key = serviceRoleKey || anonKey;
  if (!key) return supabase;

  return createClient(supabaseUrl, key, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
};

export const getServerSupabase = (cookies: any) =>
  createServerClient(
    supabaseUrl,
    anonKey,
    { cookies }
  );
