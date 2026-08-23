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
    
    if (isNaN(Number(year)) || isNaN(Number(mileage))) {
      return NextResponse.json({ error: 'Year and mileage must be numbers' }, { status: 400 });
    }
    
    const supabase = getAdminSupabase();
    const priceNum = Number(asking_price) || 0;
    
    // Insert into sell_submissions table (visible in CMS → Sell Submissions)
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
    
    if (error) {
      console.error('Supabase sell_submissions insert error:', error);
      // Fallback: also try inserting into leads table
      const { error: leadErr } = await supabase.from('leads').insert([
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
      if (leadErr) {
        console.error('Supabase leads fallback error:', leadErr);
        return NextResponse.json({ error: 'Failed to submit form' }, { status: 500 });
      }
    }

    // Send instant SMS alert to staff
    const smsText = `REVIO ALERT: New Valuation / Sell Request for ${year} ${make} ${model} (Asking N$ ${priceNum.toLocaleString()}) from ${name} (${phone}). View on CMS: https://revio-ls-platform.vercel.app/cms/sell-submissions`;
    await sendSMSNotification(smsText);

    return NextResponse.json({ success: true, id: data?.id });
    
  } catch (err) {
    console.error('Sell API error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
