import { createClient } from '@supabase/supabase-js';
import { createServerClient } from '@supabase/ssr';

export const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || '',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
);

export const getServerSupabase = (cookies: any) =>
    createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL || '',
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
        { cookies }
    );
