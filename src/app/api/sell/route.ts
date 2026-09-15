import { NextResponse } from 'next/server';
import { getAdminSupabase } from '@/lib/supabase';
import { sendSMSNotification } from '@/lib/sms';
import { sendStaffNotificationEmail } from '@/lib/email';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, phone, make, model, year, mileage, email, notes, asking_price, town, photo_urls } = body;
    
    // Server-side validation
    if (!name || typeof name !== 'string') {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }
    
    if (!phone || typeof phone !== 'string' || phone.trim().length < 5) {
      return NextResponse.json({ error: 'A valid phone or WhatsApp number is required' }, { status: 400 });
    }
    
    if (!make || !model || !year || !mileage) {
      return NextResponse.json({ error: 'Make, model, year, and mileage are required' }, { status: 400 });
    }
    
    const priceNum = Number(asking_price) || 0;
    const cleanPhone = phone.trim();
    const photosList = Array.isArray(photo_urls) ? photo_urls : [];
    let dbId = `sell-${Date.now()}`;
    const supabase = getAdminSupabase();

    try {
      // 1. Insert into sell_submissions table
      const { data, error } = await supabase.from('sell_submissions').insert([
        {
          seller_name: name.trim(),
          whatsapp_number: cleanPhone,
          email: email || '',
          make,
          model,
          year: Number(year),
          mileage: Number(mileage),
          asking_price: priceNum,
          town: town || 'Windhoek',
          photo_urls: photosList.length > 0 ? photosList : null,
          notes: notes || `Valuation Request for ${year} ${make} ${model}`,
          status: 'new'
        }
      ]).select('id').single();
      
      if (!error && data?.id) {
        dbId = data.id;
      } else if (error) {
        console.warn('Supabase sell_submissions notice:', error);
      }

      // 2. Unconditionally also insert into leads table so it appears in CMS Leads inbox
      const { error: leadErr } = await supabase.from('leads').insert([
        {
          name: name.trim(),
          customer_name: name.trim(),
          phone: cleanPhone,
          email: email || '',
          location: town || 'Windhoek',
          make,
          model,
          year: Number(year),
          mileage_km: Number(mileage),
          photo_url: photosList.length > 0 ? photosList[0] : null,
          notes: `[Vehicle Valuation / Sell Request] ${year} ${make} ${model}, Mileage: ${Number(mileage).toLocaleString()}km, Asking: N$ ${priceNum.toLocaleString()}, Town: ${town || 'Windhoek'}. ${notes || ''}`,
          lead_type: 'valuation',
          type: 'valuation',
          status: 'new',
          source: 'sell_form'
        }
      ]);
      if (leadErr) console.warn('Supabase sell lead insert notice:', leadErr);
    } catch (dbErr) {
      console.warn('Database write bypassed gracefully:', dbErr);
    }

    // 2. Send instant Email Notification to staff
    try {
      await sendStaffNotificationEmail({
        subject: `New Sell/Valuation Submission: ${year} ${make} ${model} — N$ ${priceNum.toLocaleString()}`,
        title: `Vehicle Valuation / Sell Car Request`,
        customerName: name,
        phone: cleanPhone,
        email: email || '',
        details: {
          Vehicle: `${year} ${make} ${model}`,
          Mileage: `${Number(mileage).toLocaleString()} km`,
          "Asking Price": `N$ ${priceNum.toLocaleString()}`,
          Town: town || 'Windhoek',
          Notes: notes || 'No additional notes provided',
        },
        actionUrl: 'https://revio-ls-platform.vercel.app/cms/sell-submissions',
        actionText: 'Promote or Review in CMS',
      });
    } catch (e) {
      console.warn('Staff notification email error:', e);
    }

    // 3. Send instant SMS alert to staff
    try {
      const smsText = `REVIO ALERT: New Valuation / Sell Request for ${year} ${make} ${model} (Asking N$ ${priceNum.toLocaleString()}) from ${name} (${cleanPhone}). View on CMS: https://revio-ls-platform.vercel.app/cms/sell-submissions`;
      await sendSMSNotification(smsText);
    } catch {}

    return NextResponse.json({ success: true, id: dbId });
    
  } catch (err: any) {
    console.error('Sell API error:', err);
    return NextResponse.json({ success: false, error: err?.message || 'Failed to submit valuation request.' }, { status: 500 });
  }
}
