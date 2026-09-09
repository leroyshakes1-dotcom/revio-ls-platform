const dotenv = require('dotenv');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

const anon = createClient(supabaseUrl, anonKey);
const admin = createClient(supabaseUrl, serviceRoleKey);

async function check() {
  console.log('=== 1. CHECKING ANON SELECT ===');
  const tables = ['vehicles', 'leads', 'dealers', 'bookings', 'inspections', 'reviews', 'sell_submissions', 'blog_posts', 'profiles'];
  for (const t of tables) {
    const { data, error } = await anon.from(t).select('*').limit(2);
    if (error) {
      console.log('[ANON SELECT ' + t + ']: ERROR -> ' + error.message);
    } else {
      console.log('[ANON SELECT ' + t + ']: SUCCESS -> rows: ' + (data ? data.length : 0));
    }
  }

  console.log('\n=== 2. CHECKING ANON WRITE ===');
  const { error: vehErr } = await anon.from('vehicles').update({ featured: true }).eq('id', 'ford-ranger-raptor-3.0-v6');
  console.log('ANON vehicle update: ' + (vehErr ? 'ERROR -> ' + vehErr.message : 'SUCCESS'));

  const { error: insErr } = await anon.from('vehicles').insert([{ id: 'test-anon-' + Date.now(), title: 'test', price_nad: 100 }]);
  console.log('ANON vehicle insert: ' + (insErr ? 'ERROR -> ' + insErr.message : 'SUCCESS'));

  const { data: firstLead } = await admin.from('leads').select('id').limit(1);
  if (firstLead && firstLead[0]) {
    const { error: leadErr } = await anon.from('leads').update({ status: 'contacted' }).eq('id', firstLead[0].id);
    console.log('ANON lead update: ' + (leadErr ? 'ERROR -> ' + leadErr.message : 'SUCCESS'));
  }

  console.log('\n=== 3. CHECKING AUTH USERS & STAFF ROLES ===');
  const { data: usersData } = await admin.auth.admin.listUsers();
  console.log('Auth users: ', usersData ? usersData.users.map(u => ({ id: u.id, email: u.email })) : []);

  const { data: profiles, error: pErr } = await admin.from('profiles').select('*');
  console.log('Profiles: ', profiles, pErr ? pErr.message : '');

  const { data: staffTable, error: sErr } = await admin.from('staff_users').select('*');
  console.log('staff_users: ', staffTable, sErr ? sErr.message : '');

  console.log('\n=== 4. TEST SIGN-IN WITH STAFF CREDENTIALS ===');
  const staffEmail = process.env.STAFF_ACCOUNT_EMAIL || 'staff@revioautomotive.com';
  const staffPassword = process.env.STAFF_ACCOUNT_PASSWORD || 'RevioStaffPassword2026!';
  const { data: loginData, error: loginErr } = await anon.auth.signInWithPassword({
    email: staffEmail,
    password: staffPassword
  });
  console.log('Sign-in with staff account: ' + (loginErr ? 'ERROR -> ' + loginErr.message : 'SUCCESS -> UID: ' + (loginData.user ? loginData.user.id : 'none')));

  if (loginData && loginData.session) {
    const staffClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: 'Bearer ' + loginData.session.access_token } }
    });
    console.log('\n=== 5. CHECKING STAFF CLIENT SELECT & WRITE ===');
    for (const t of tables) {
      const { data, error } = await staffClient.from(t).select('*').limit(2);
      if (error) {
        console.log('[STAFF SELECT ' + t + ']: ERROR -> ' + error.message);
      } else {
        console.log('[STAFF SELECT ' + t + ']: SUCCESS -> rows: ' + (data ? data.length : 0));
      }
    }

    const { error: staffVehUpdate } = await staffClient.from('vehicles').update({ featured: true }).eq('id', 'ford-ranger-raptor-3.0-v6');
    console.log('STAFF vehicle update: ' + (staffVehUpdate ? 'ERROR -> ' + staffVehUpdate.message : 'SUCCESS'));

    // Try staff vehicle insert
    const testId = 'test-staff-' + Date.now();
    const { error: staffVehInsert } = await staffClient.from('vehicles').insert([{ id: testId, title: 'Staff Test Vehicle', price_nad: 500000, make: 'BMW', model: 'M3', year: 2024 }]);
    console.log('STAFF vehicle insert: ' + (staffVehInsert ? 'ERROR -> ' + staffVehInsert.message : 'SUCCESS'));
    if (!staffVehInsert) {
      await admin.from('vehicles').delete().eq('id', testId);
    }
  }
}

check().catch(console.error);
