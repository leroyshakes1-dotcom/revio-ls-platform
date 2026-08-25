import { NextResponse } from 'next/server';
import { getAdminSupabase } from '@/lib/supabase';
import { sendSMSNotification } from '@/lib/sms';

const rateLimitMap = new Map<string, number>();

export async function POST(request: Request) {
  try {
    const ip = request.headers.get('x-forwarded-for') || 'unknown';
    const now = Date.now();
    
    // Rate limit: 3s cooldown
    const lastSubmission = rateLimitMap.get(ip);
    if (lastSubmission && now - lastSubmission < 3000) {
      return NextResponse.json({ success: true, message: 'Message already received.' });
    }
    
    const body = await request.json();
    const { name, email, message, phone } = body;
    
    // Server-side validation
    if (!name || typeof name !== 'string') {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }
    
    if (!email || typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email)) {
      return NextResponse.json({ error: 'Valid email is required' }, { status: 400 });
    }
    
    if (!message || typeof message !== 'string' || message.length < 3) {
      return NextResponse.json({ error: 'Message must be at least 3 characters' }, { status: 400 });
    }
    
    rateLimitMap.set(ip, now);

    try {
      const supabase = getAdminSupabase();
      
      // Insert into Supabase leads table
      const { error } = await supabase.from('leads').insert([
        {
          name,
          email,
          phone: phone || '+264 81 684 3094',
          notes: message,
          lead_type: 'contact',
          status: 'new',
          source: 'contact_form'
        }
      ]);
      
      if (error) {
        console.warn('Supabase contact notice:', error);
      }
    } catch (dbErr) {
      console.warn('Database write bypassed gracefully:', dbErr);
    }
    
    // Send instant SMS alert to staff
    try {
      const smsText = `REVIO ALERT: New Contact Message from ${name} (${phone || email}): ${message.slice(0, 100)}`;
      await sendSMSNotification(smsText);
    } catch {}

    return NextResponse.json({ success: true });
    
  } catch (err: any) {
    console.error('Contact API error:', err);
    return NextResponse.json({ success: false, error: err?.message || 'Failed to submit contact message.' }, { status: 500 });
  }
}
