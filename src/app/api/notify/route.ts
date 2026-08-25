import { NextResponse } from 'next/server';
import { getAdminSupabase } from '@/lib/supabase';
import { sendSMSNotification } from '@/lib/sms';

const rateLimitMap = new Map<string, number>();

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { type, customerName, phone, email, vehicleTitle, notes, location, preferredDate } = body;

    if (!customerName || !phone) {
      return NextResponse.json({ success: false, error: 'Customer name and phone number are required' }, { status: 400 });
    }

    // Rate limiting: prevent spam within 3 seconds
    const rateKey = `${phone}_${type || 'lead'}`;
    const lastSubmit = rateLimitMap.get(rateKey);
    if (lastSubmit && Date.now() - lastSubmit < 3000) {
      return NextResponse.json({ success: true, message: 'Request already received.' });
    }
    rateLimitMap.set(rateKey, Date.now());

    let dbId = `lead-${Date.now()}`;

    try {
      const supabase = getAdminSupabase();

      // If it's a test drive or booking request, insert into `bookings` table
      if (type === 'booking') {
        const { error: bError } = await supabase
          .from('bookings')
          .insert([{
            customer_name: customerName,
            phone,
            email: email || 'not-provided@revio.com',
            vehicle_title: vehicleTitle || 'General Vehicle Inquiry',
            preferred_location: location || 'Windhoek',
            preferred_date: preferredDate || new Date().toISOString().split('T')[0],
            type: 'test_drive',
            status: 'pending',
            notes: notes || 'VIP Test Drive Request'
          }]);

        if (bError) {
          console.warn('Supabase booking insert notice:', bError);
        }
      }

      // Always insert into `leads` table so it shows on CMS leads dashboard
      const { data: dbData, error: dbError } = await supabase
        .from('leads')
        .insert([{
          name: customerName,
          phone,
          email: email || 'not-provided@revio.com',
          lead_type: type || 'consultation',
          notes: `[Location: ${location || 'Windhoek'}] [Vehicle: ${vehicleTitle || 'N/A'}] ${notes || ''}`,
          status: 'new',
          source: 'website_direct'
        }])
        .select('id')
        .single();

      if (!dbError && dbData?.id) {
        dbId = dbData.id;
      }
    } catch (dbErr) {
      console.warn('Database write bypassed gracefully:', dbErr);
    }

    // Send email via Resend if key exists
    if (process.env.RESEND_API_KEY) {
      try {
        await fetch('https://api.resend.com/emails', {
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
      } catch (e) {
        console.warn('Resend email error:', e);
      }
    }

    // Send instant SMS alert to staff
    try {
      const smsText = `REVIO ALERT: New ${type || 'Lead'} from ${customerName} (${phone}). Check CMS: https://revio-ls-platform.vercel.app/cms/leads`;
      await sendSMSNotification(smsText);
    } catch {}

    return NextResponse.json({ success: true, id: dbId });
  } catch (err: any) {
    console.error('API /notify error:', err);
    return NextResponse.json({ success: false, error: err?.message || 'Failed to process request.' }, { status: 500 });
  }
}
