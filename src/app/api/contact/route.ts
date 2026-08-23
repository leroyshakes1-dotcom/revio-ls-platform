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
      return NextResponse.json(
        { error: 'Please wait a moment before resubmitting.' },
        { status: 429 }
      );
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
    
    if (!message || typeof message !== 'string' || message.length < 5) {
      return NextResponse.json({ error: 'Message must be at least 5 characters' }, { status: 400 });
    }
    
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
      console.error('Supabase error:', error);
      return NextResponse.json({ error: 'Failed to submit form' }, { status: 500 });
    }
    
    rateLimitMap.set(ip, now);
    
    // Send instant SMS alert to staff
    const smsText = `REVIO ALERT: New Contact Message from ${name} (${phone || email}): ${message.slice(0, 100)}`;
    await sendSMSNotification(smsText);

    return NextResponse.json({ success: true });
    
  } catch (err) {
    console.error('Contact API error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
