import { NextResponse } from 'next/server';
import { getAdminSupabase } from '@/lib/supabase';
import { sendSMSNotification } from '@/lib/sms';
import { sendStaffNotificationEmail } from '@/lib/email';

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
    const supabase = getAdminSupabase();
    const contactEmail = email || '';
    const safeLocation = location || 'Windhoek';

    // Sanitize date for PostgreSQL date column
    let safeDate = new Date().toISOString().split('T')[0];
    if (preferredDate && /^\d{4}-\d{2}-\d{2}$/.test(preferredDate)) {
      safeDate = preferredDate;
    }

    try {
      // 1. If it's a test drive or booking request, insert into `bookings` table
      if (type === 'booking' || type === 'test_drive') {
        const { error: bError } = await supabase
          .from('bookings')
          .insert([{
            customer_name: customerName,
            phone,
            email: contactEmail || 'not-provided@revio.com',
            vehicle_title: vehicleTitle || 'General Vehicle Inquiry',
            preferred_location: safeLocation,
            preferred_date: safeDate,
            type: 'test_drive',
            status: 'pending',
            notes: notes || 'VIP Test Drive Request'
          }]);

        if (bError) {
          console.warn('Supabase booking insert notice:', bError);
        }
      }

      // 2. Always insert into `leads` table so it shows on CMS leads dashboard
      const { data: dbData, error: dbError } = await supabase
        .from('leads')
        .insert([{
          name: customerName,
          customer_name: customerName,
          phone,
          email: contactEmail || 'not-provided@revio.com',
          type: type || 'consultation',
          lead_type: type || 'consultation',
          location: safeLocation,
          notes: `[Location: ${safeLocation}] [Vehicle: ${vehicleTitle || 'N/A'}] ${notes || ''}`,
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

    // 3. Send email to staff via unified email sender
    try {
      await sendStaffNotificationEmail({
        subject: `New ${type ? type.toUpperCase() : 'LEAD'}: ${customerName} (${phone})`,
        title: `New Customer ${type === 'booking' ? 'Test Drive Booking' : type === 'finance_application' ? 'Finance Pre-Approval Application' : 'Inquiry'}`,
        customerName,
        phone,
        email: contactEmail,
        details: {
          Type: type || 'General Lead',
          Vehicle: vehicleTitle || 'None specified',
          Location: safeLocation,
          "Preferred Date": preferredDate || 'Flexible / ASAP',
          Notes: notes || 'None provided',
        },
        actionUrl: 'https://revio-ls-platform.vercel.app/cms/leads',
        actionText: 'View in CMS Dashboard',
      });
    } catch (e) {
      console.warn('Staff notification email error:', e);
    }

    // 4. Send instant SMS alert to staff
    try {
      const smsText = `REVIO ALERT: New ${type || 'Lead'} from ${customerName} (${phone}) for ${vehicleTitle || 'vehicle'}. Check CMS: https://revio-ls-platform.vercel.app/cms/leads`;
      await sendSMSNotification(smsText);
    } catch {}

    return NextResponse.json({ success: true, id: dbId });
  } catch (err: any) {
    console.error('API /notify error:', err);
    return NextResponse.json({ success: false, error: err?.message || 'Failed to process request.' }, { status: 500 });
  }
}
