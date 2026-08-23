import { NextResponse } from 'next/server';
import { getAdminSupabase } from '@/lib/supabase';

const rateLimitMap = new Map<string, number>();

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { vehicle, location, packageType, date, contactInfo } = body;

    // Rate limiting
    if (contactInfo) {
      const lastSubmit = rateLimitMap.get(contactInfo);
      if (lastSubmit && Date.now() - lastSubmit < 60000) {
        return NextResponse.json({ success: false, error: 'Rate limit exceeded. Please wait 60 seconds.' }, { status: 429 });
      }
      rateLimitMap.set(contactInfo, Date.now());
    }

    const supabase = getAdminSupabase();

    // Insert into Supabase `bookings`
    // supabase client is imported at top
    
    // Attempt to extract name and phone from contactInfo, simplistic approach
    const parts = contactInfo ? contactInfo.split('-') : [];
    const name = parts[0]?.trim() || contactInfo || 'Unknown';
    const phone = parts[1]?.trim() || '';

    const { data: dbData, error: dbError } = await supabase
      .from('bookings')
      .insert([{
        vehicle_id: vehicle,
        status: 'pending',
        preferred_date: date,
        type: 'inspection',
        customer_name: name,
        phone: phone,
        notes: `[Package: ${packageType}] [Location: ${location}]`
      }])
      .select('id')
      .single();

    if (dbError) {
      console.error('Supabase error inserting booking:', dbError);
      return NextResponse.json({ success: false, error: 'Failed to save booking' }, { status: 500 });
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
          subject: `New Inspection Booking — ${name}`,
          html: `<p><strong>New Inspection Booking</strong></p>
                 <p><strong>Contact Info:</strong> ${contactInfo}</p>
                 <p><strong>Vehicle:</strong> ${vehicle}</p>
                 <p><strong>Location:</strong> ${location}</p>
                 <p><strong>Package:</strong> ${packageType}</p>
                 <p><strong>Requested Date:</strong> ${date}</p>`
        })
      });
      if (!emailRes.ok) {
         console.error('Resend error:', await emailRes.text());
      }
    }

    return NextResponse.json({ success: true, id: dbData?.id });
  } catch (err: any) {
    console.error('API /notify-booking error:', err);
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
  }
}
