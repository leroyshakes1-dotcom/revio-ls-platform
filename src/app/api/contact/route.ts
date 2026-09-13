import { NextResponse } from 'next/server';
import { getAdminSupabase } from '@/lib/supabase';
import { sendSMSNotification } from '@/lib/sms';
import { sendStaffNotificationEmail } from '@/lib/email';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, message, phone, subject } = body;
    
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

    const contactPhone = phone || '+264 81 684 3094';
    const supabase = getAdminSupabase();

    // Dedup check: 30s throttle
    try {
      const thirtySecsAgo = new Date(Date.now() - 30000).toISOString();
      const { data: recent } = await supabase
        .from('leads')
        .select('id')
        .eq('email', email)
        .eq('source', 'contact_form')
        .gte('created_at', thirtySecsAgo)
        .limit(1);
      if (recent && recent.length > 0) {
        return NextResponse.json(
          { success: true, message: 'Message received. We will be in touch shortly.' }
        );
      }
    } catch {}

    // 1. Insert into Supabase leads table
    try {
      const { error } = await supabase.from('leads').insert([
        {
          name: name.trim(),
          customer_name: name.trim(),
          email: email.trim(),
          phone: contactPhone,
          notes: message,
          type: 'contact',
          lead_type: 'contact',
          status: 'new',
          source: 'contact_form'
        }
      ]);
      
      if (error) {
        console.warn('Supabase contact insert notice:', error);
      }
    } catch (dbErr) {
      console.warn('Database write notice:', dbErr);
    }

    // 2. Send instant Email Notification to staff
    try {
      await sendStaffNotificationEmail({
        subject: `New Contact Inquiry from ${name}`,
        title: `Website Contact Form Submission (${subject || 'General'})`,
        customerName: name,
        phone: contactPhone,
        email,
        details: {
          Subject: subject || 'General Inquiry',
          Message: message,
          Source: 'Website Contact Page',
        },
        actionUrl: 'https://revio-ls-platform.vercel.app/cms/leads',
        actionText: 'Review in CMS Leads Inbox',
      });
    } catch (emailErr) {
      console.warn('Email alert notice:', emailErr);
    }
    
    // 3. Send instant SMS alert to staff
    try {
      const smsText = `REVIO ALERT: New Contact Message from ${name} (${contactPhone}): ${message.slice(0, 100)}`;
      await sendSMSNotification(smsText);
    } catch {}

    return NextResponse.json({ success: true });
    
  } catch (err: any) {
    console.error('Contact API error:', err);
    return NextResponse.json({ success: false, error: err?.message || 'Failed to submit contact message.' }, { status: 500 });
  }
}
