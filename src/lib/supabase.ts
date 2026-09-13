import { createClient } from '@supabase/supabase-js';
import { createServerClient } from '@supabase/ssr';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://nrstwehtokajkfkuhkwh.supabase.co';
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5yc3R3ZWh0b2thamtma3Voa3doIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU3NTQxMjIsImV4cCI6MjEwMTMzMDEyMn0.JWoVCIEOdGZZwe_RDpFYrxuMHK2JQ9qXzX9wQPBgzog';
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'sb_secret_4npz9PVQn6TZeT96MCca5w_Em-CaDmm';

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
