import { NextResponse } from 'next/server';
import { getAdminSupabase } from '@/lib/supabase';
import { sendSMSNotification } from '@/lib/sms';

const rateLimitMap = new Map<string, number>();

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { type, customerName, phone, email, vehicleTitle, notes, location } = body;

    // Rate limiting: check if same phone submitted within last 60s
    if (phone) {
      const lastSubmit = rateLimitMap.get(phone);
      if (lastSubmit && Date.now() - lastSubmit < 60000) {
        return NextResponse.json({ success: false, error: 'Rate limit exceeded. Please wait 60 seconds.' }, { status: 429 });
      }
      rateLimitMap.set(phone, Date.now());
    }

    const supabase = getAdminSupabase();

    // Insert into Supabase `leads`
    const { data: dbData, error: dbError } = await supabase
      .from('leads')
      .insert([{
        name: customerName,
        phone,
        email,
        lead_type: type || 'consultation',
        notes: `[Location: ${location || 'Unknown'}] [Vehicle: ${vehicleTitle || 'N/A'}] ${notes || ''}`,
        status: 'new',
        source: 'website_direct'
      }])
      .select('id')
      .single();

    if (dbError) {
      console.error('Supabase error inserting lead:', dbError);
      return NextResponse.json({ success: false, error: 'Failed to save submission' }, { status: 500 });
    }

    // Send email via Resend
    if (process.env.RESEND_API_KEY) {
      const emailRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          from: 'Revio Platform <noreply@revioautomotive.com>',
          to: [process.env.STAFF_EMAIL || 'revioautomotivecc@gmail.com'],
          subject: `New ${type || 'Lead'} submission — ${customerName}`,
          html: `<p><strong>New ${type || 'Lead'} Submission</strong></p>
                 <p><strong>Name:</strong> ${customerName}</p>
                 <p><strong>Phone:</strong> ${phone}</p>
                 ${email ? `<p><strong>Email:</strong> ${email}</p>` : ''}
                 ${location ? `<p><strong>Location:</strong> ${location}</p>` : ''}
                 ${vehicleTitle ? `<p><strong>Vehicle:</strong> ${vehicleTitle}</p>` : ''}
                 <p><strong>Notes:</strong> ${notes}</p>`
        })
      });
      if (!emailRes.ok) {
         console.error('Resend error:', await emailRes.text());
      }
    }

    // Send instant SMS alert to staff
    const smsText = `REVIO ALERT: New ${type || 'Lead'} from ${customerName} (${phone}). Check CMS: https://revio-ls-platform.vercel.app/cms/leads`;
    await sendSMSNotification(smsText);

    return NextResponse.json({ success: true, id: dbData?.id });
  } catch (err: any) {
    console.error('API /notify error:', err);
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
  }
}
