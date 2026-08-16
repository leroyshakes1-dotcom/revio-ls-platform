import { NextResponse } from 'next/server';

export const revalidate = 21600; // 6 hours

export async function GET() {
  try {
    const response = await fetch('https://open.er-api.com/v6/latest/NAD', {
      next: { revalidate: 21600 }
    });

    if (!response.ok) {
      throw new Error(`API returned ${response.status}`);
    }

    const data = await response.json();
    
    // We only care about specific currencies
    const targetCurrencies = ['USD', 'EUR', 'GBP', 'ZAR', 'BWP'];
    const filteredRates: Record<string, number> = {};
    
    if (data && data.rates) {
      targetCurrencies.forEach(currency => {
        if (data.rates[currency]) {
          filteredRates[currency] = data.rates[currency];
        }
      });
    }

    return NextResponse.json({
      rates: filteredRates,
      timestamp: data.time_last_update_unix,
      base: 'NAD'
    });
  } catch (error) {
    console.error('Failed to fetch exchange rates:', error);
    return NextResponse.json({ rates: null, error: 'fetch_failed' }, { status: 500 });
  }
}
