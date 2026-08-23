import { NextResponse } from 'next/server';
import { getAdminSupabase } from '@/lib/supabase';
import { sendSMSNotification } from '@/lib/sms';

const rateLimitMap = new Map<string, number>();

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { vehicle, location, packageType, date, contactInfo } = body;

    // Rate limiting: 5s cooldown
    if (contactInfo) {
      const lastSubmit = rateLimitMap.get(contactInfo);
      if (lastSubmit && Date.now() - lastSubmit < 5000) {
        return NextResponse.json({ success: false, error: 'Please wait a moment before resubmitting.' }, { status: 429 });
      }
      rateLimitMap.set(contactInfo, Date.now());
    }

    const supabase = getAdminSupabase();
    
    // Extract name and phone from contactInfo (e.g. "Johan Steenkamp - +264 81 123 4567" or single string)
    const parts = contactInfo ? String(contactInfo).split(/[-–|]/) : [];
    const name = parts[0]?.trim() || contactInfo || 'Inspection Client';
    const phone = parts[1]?.trim() || contactInfo || '+264 81 684 3094';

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

    if (dbError) {
      console.error('Supabase error inserting booking:', dbError);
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
        console.error('Resend error:', e);
      }
    }

    // Send instant SMS alert to staff
    const smsText = `REVIO ALERT: New 150-Pt Inspection Booking for ${vehicle || 'Vehicle'} from ${name} (${phone}) on ${date}. View CMS: https://revio-ls-platform.vercel.app/cms/bookings`;
    await sendSMSNotification(smsText);

    return NextResponse.json({ success: true, id: dbData?.id });
  } catch (err: any) {
    console.error('API /notify-booking error:', err);
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
  }
}
