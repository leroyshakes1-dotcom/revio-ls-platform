import { NextResponse } from 'next/server';
import { getAdminSupabase } from '@/lib/supabase';
import { sendSMSNotification } from '@/lib/sms';
import { sendStaffNotificationEmail } from '@/lib/email';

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
    const supabase = getAdminSupabase();

    let safeDate = new Date().toISOString().split('T')[0];
    if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
      safeDate = date;
    }

    try {
      // 1. Insert into bookings table
      const { data: dbData, error: dbError } = await supabase
        .from('bookings')
        .insert([{
          vehicle_id: vehicle || 'General Vehicle',
          vehicle_title: vehicle || '150-Point Inspection Booking',
          status: 'pending',
          preferred_date: safeDate,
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
        console.warn('Supabase booking insert notice:', dbError);
      }

      // 2. Unconditionally also insert into leads table so it appears in CMS Leads inbox
      const { error: leadErr } = await supabase.from('leads').insert([{
        name,
        customer_name: name,
        phone,
        lead_type: 'inspection',
        type: 'inspection',
        location: location || 'Windhoek',
        notes: `[Inspection Booking] Vehicle: ${vehicle || 'General'} | Package: ${packageType || '150-Point'} | Date: ${safeDate} | Location: ${location || 'Windhoek'}`,
        status: 'new',
        source: 'inspection_form'
      }]);
      if (leadErr) console.warn('Supabase inspection lead insert notice:', leadErr);
    } catch (dbErr) {
      console.warn('Database write bypassed gracefully:', dbErr);
    }

    // Send email via unified sender
    try {
      await sendStaffNotificationEmail({
        subject: `New Inspection Booking: ${name} (${vehicle || 'General Vehicle'})`,
        title: `150-Point Master Inspection Booking`,
        customerName: name,
        phone,
        details: {
          Vehicle: vehicle || 'General Vehicle',
          Package: packageType || '150-Point Inspection',
          Location: location || 'Windhoek',
          "Scheduled Date": safeDate,
          "Contact Info": contactInfo,
        },
        actionUrl: 'https://revio-ls-platform.vercel.app/cms/bookings',
        actionText: 'View in Bookings Management',
      });
    } catch (e) {
      console.warn('Resend error:', e);
    }

    // Send instant SMS alert to staff
    try {
      const smsText = `REVIO ALERT: New 150-Pt Inspection Booking for ${vehicle || 'Vehicle'} from ${name} (${phone}) on ${safeDate}. View CMS: https://revio-ls-platform.vercel.app/cms/bookings`;
      await sendSMSNotification(smsText);
    } catch {}

    return NextResponse.json({ success: true, id: dbId });
  } catch (err: any) {
    console.error('API /notify-booking error:', err);
    return NextResponse.json({ success: false, error: err?.message || 'Failed to record inspection booking.' }, { status: 500 });
  }
}
