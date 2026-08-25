import { NextResponse } from 'next/server';
import { getAdminSupabase } from '@/lib/supabase';
import { sendSMSNotification } from '@/lib/sms';

const rateLimitMap = new Map<string, number>();

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { vehicle, location, packageType, date, contactInfo } = body;

    // Rate limiting: 3s cooldown
    if (contactInfo) {
      const lastSubmit = rateLimitMap.get(contactInfo);
      if (lastSubmit && Date.now() - lastSubmit < 3000) {
        return NextResponse.json({ success: true, message: 'Request already received.' });
      }
      rateLimitMap.set(contactInfo, Date.now());
    }

    const parts = contactInfo ? String(contactInfo).split(/[-–|]/) : [];
    const name = parts[0]?.trim() || contactInfo || 'Inspection Client';
    const phone = parts[1]?.trim() || contactInfo || '+264 81 684 3094';

    let dbId = `booking-${Date.now()}`;

    try {
      const supabase = getAdminSupabase();
      const { data: dbData, error: dbError } = await supabase
        .from('bookings')
        .insert([{
          vehicle_id: vehicle || 'General Vehicle',
          vehicle_title: vehicle || 'Inspection Booking',
          status: 'pending',
          preferred_date: date || new Date().toISOString().split('T')[0],
          preferred_location: location || 'Windhoek',
          type: 'inspection',
          customer_name: name,
          phone: phone,
          notes: `[Package: ${packageType || '150-Point Digital'}] [Location: ${location || 'Windhoek'}]`
        }])
        .select('id')
        .single();

      if (!dbError && dbData?.id) {
        dbId = dbData.id;
      } else if (dbError) {
        console.warn('Supabase booking notice:', dbError);
        // Fallback: insert into leads
        await supabase.from('leads').insert([{
          name,
          phone,
          lead_type: 'inspection',
          notes: `[Inspection Booking] Vehicle: ${vehicle} | Package: ${packageType} | Date: ${date} | Location: ${location}`,
          status: 'new',
          source: 'inspection_form'
        }]);
      }
    } catch (dbErr) {
      console.warn('Database write bypassed gracefully:', dbErr);
    }

    // Send email via Resend if configured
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
            subject: `New Inspection Booking — ${name}`,
            html: `<p><strong>New Inspection Booking</strong></p>
                   <p><strong>Contact:</strong> ${contactInfo}</p>
                   <p><strong>Vehicle:</strong> ${vehicle}</p>
                   <p><strong>Location:</strong> ${location}</p>
                   <p><strong>Package:</strong> ${packageType}</p>
                   <p><strong>Requested Date:</strong> ${date}</p>`
          })
        });
      } catch (e) {
        console.warn('Resend error:', e);
      }
    }

    // Send instant SMS alert to staff
    try {
      const smsText = `REVIO ALERT: New 150-Pt Inspection Booking for ${vehicle || 'Vehicle'} from ${name} (${phone}) on ${date}. View CMS: https://revio-ls-platform.vercel.app/cms/bookings`;
      await sendSMSNotification(smsText);
    } catch {}

    return NextResponse.json({ success: true, id: dbId });
  } catch (err: any) {
    console.error('API /notify-booking error:', err);
    return NextResponse.json({ success: false, error: err?.message || 'Failed to record inspection booking.' }, { status: 500 });
  }
}
