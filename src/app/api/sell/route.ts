import { NextResponse } from 'next/server';
import { getAdminSupabase } from '@/lib/supabase';
import { sendSMSNotification } from '@/lib/sms';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, phone, make, model, year, mileage, email, notes, asking_price, town } = body;
    
    // Server-side validation
    if (!name || typeof name !== 'string') {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }
    
    if (!phone || typeof phone !== 'string' || !/^[+0]/.test(phone)) {
      return NextResponse.json({ error: 'Valid phone number starting with + or 0 is required' }, { status: 400 });
    }
    
    if (!make || !model || !year || !mileage) {
      return NextResponse.json({ error: 'Make, model, year, and mileage are required' }, { status: 400 });
    }
    
    const priceNum = Number(asking_price) || 0;
    let dbId = `sell-${Date.now()}`;

    try {
      const supabase = getAdminSupabase();
      
      // Insert into sell_submissions table
      const { data, error } = await supabase.from('sell_submissions').insert([
        {
          seller_name: name,
          whatsapp_number: phone,
          email: email || '',
          make,
          model,
          year: Number(year),
          mileage: Number(mileage),
          asking_price: priceNum,
          town: town || 'Windhoek',
          notes: notes || `Valuation Request for ${year} ${make} ${model}`,
          status: 'new'
        }
      ]).select('id').single();
      
      if (!error && data?.id) {
        dbId = data.id;
      } else if (error) {
        console.warn('Supabase sell_submissions notice:', error);
        // Fallback: also try inserting into leads table
        await supabase.from('leads').insert([
          {
            name,
            phone,
            email: email || '',
            notes: `Vehicle Details: ${year} ${make} ${model}, Mileage: ${mileage}km, Asking Price: N$ ${priceNum}, Town: ${town || 'Windhoek'}`,
            lead_type: 'valuation',
            status: 'new',
            source: 'sell_form'
          }
        ]);
      }
    } catch (dbErr) {
      console.warn('Database write bypassed gracefully:', dbErr);
    }

    // Send instant SMS alert to staff
    try {
      const smsText = `REVIO ALERT: New Valuation / Sell Request for ${year} ${make} ${model} (Asking N$ ${priceNum.toLocaleString()}) from ${name} (${phone}). View on CMS: https://revio-ls-platform.vercel.app/cms/sell-submissions`;
      await sendSMSNotification(smsText);
    } catch {}

    return NextResponse.json({ success: true, id: dbId });
    
  } catch (err: any) {
    console.error('Sell API error:', err);
    return NextResponse.json({ success: false, error: err?.message || 'Failed to submit valuation request.' }, { status: 500 });
  }
}
