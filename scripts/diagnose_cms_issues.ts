import dotenv from 'dotenv';
import path from 'path';
import { createClient } from '@supabase/supabase-js';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

const anon = createClient(supabaseUrl, anonKey);
const admin = createClient(supabaseUrl, serviceRoleKey);

async function check() {
  console.log('=== 1. CHECKING ANON SELECT (What browser gets without auth) ===');
  const tables = ['vehicles', 'leads', 'dealers', 'bookings', 'inspections', 'reviews', 'sell_submissions', 'blog_posts', 'profiles'];
  for (const t of tables) {
    const { data, error } = await anon.from(t).select('*').limit(2);
    if (error) {
      console.log(❌ ANON SELECT : ERROR ->, error.message, error.code, error.details);
    } else {
      console.log(✅ ANON SELECT : SUCCESS -> rows returned:, data?.length);
    }
  }

  console.log('\n=== 2. CHECKING ANON WRITE (What happens if CMS user has no active JWT) ===');
  // Try vehicle update
  const { error: vehErr } = await anon.from('vehicles').update({ featured: true }).eq('id', 'ford-ranger-raptor-3.0-v6');
  console.log('ANON vehicle update:', vehErr ? ❌  : '✅ Allowed (RLS bypassed!)');

  // Try vehicle insert
  const { error: insErr } = await anon.from('vehicles').insert([{ id: 'test-anon-' + Date.now(), title: 'test', price_nad: 100 }]);
  console.log('ANON vehicle insert:', insErr ? ❌  : '✅ Allowed');

  // Try leads update
  const { data: firstLead } = await admin.from('leads').select('id').limit(1);
  if (firstLead && firstLead[0]) {
    const { error: leadErr } = await anon.from('leads').update({ status: 'contacted' }).eq('id', firstLead[0].id);
    console.log('ANON lead update:', leadErr ? ❌  : '✅ Allowed');
  }

  console.log('\n=== 3. CHECKING STAFF AUTH USER ===');
  const { data: staffUser, error: staffErr } = await admin.auth.admin.listUsers();
  console.log('Users in auth.users:', staffUser?.users?.map(u => ({ id: u.id, email: u.email })));

  const { data: profiles } = await admin.from('profiles').select('*');
  console.log('Profiles:', profiles);

  const { data: staffTable } = await admin.from('staff_users').select('*');
  console.log('staff_users table:', staffTable);

  console.log('\n=== 4. TEST is_staff() FOR EACH USER ===');
  if (staffUser?.users) {
    for (const u of staffUser.users) {
      const { data, error } = await admin.rpc('is_staff'); // as service role, auth.uid() is null
      console.log(User : ID );
    }
  }
}

check().catch(console.error);
