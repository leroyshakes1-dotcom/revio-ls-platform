'use client';

import React from 'react';
import { useCurrency } from '@/lib/currencyContext';

const currencyFlags: Record<string, string> = {
  NAD: '🇳🇦',
  USD: '🇺🇸',
  EUR: '🇪🇺',
  GBP: '🇬🇧',
  ZAR: '🇿🇦',
  BWP: '🇧🇼'
};

export default function CurrencySelector() {
  const { selectedCurrency, setSelectedCurrency } = useCurrency();

  const handleSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedCurrency(e.target.value as any);
  };

  return (
    <div className="relative inline-flex items-center">
      <div className="pointer-events-none absolute left-2 text-xs flex items-center justify-center">
        {currencyFlags[selectedCurrency]}
      </div>
      <select
        value={selectedCurrency}
        onChange={handleSelect}
        className="appearance-none bg-[#1E2A3A] border border-[#2D3748] rounded-xl text-xs text-white pl-7 pr-6 py-1.5 focus:outline-none focus:ring-1 focus:ring-orange-500 cursor-pointer"
      >
        {Object.entries(currencyFlags).map(([code, flag]) => (
          <option key={code} value={code}>
            {code}
          </option>
        ))}
      </select>
      <div className="pointer-events-none absolute right-2 flex items-center">
        <svg className="w-3 h-3 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
        </svg>
      </div>
    </div>
  );
}
