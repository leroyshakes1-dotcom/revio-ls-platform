import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { sendSMSNotification } from '@/lib/sms';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, phone, make, model, year, mileage, email } = body;
    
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
    
    // Insert into Supabase leads table
    const { data, error } = await supabase.from('leads').insert([
      {
        name,
        phone,
        email: email || '',
        notes: `Vehicle Details: ${year} ${make} ${model}, Mileage: ${mileage}km`,
        lead_type: 'valuation',
        status: 'new'
      }
    ]).select('id').single();
    
    if (error) {
      console.error('Supabase error:', error);
      return NextResponse.json({ error: 'Failed to submit form' }, { status: 500 });
    }

    // Send instant SMS alert to staff
    const smsText = `REVIO ALERT: New Valuation / Sell Request for ${year} ${make} ${model} from ${name} (${phone}). View on CMS: https://revio-ls-platform.vercel.app/cms/sell-submissions`;
    await sendSMSNotification(smsText);

    return NextResponse.json({ success: true, id: data.id });
    
  } catch (err) {
    console.error('Sell API error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
