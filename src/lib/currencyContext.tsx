'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';

type Currency = 'NAD' | 'USD' | 'EUR' | 'GBP' | 'ZAR' | 'BWP';

const currencySymbols: Record<Currency, string> = {
  NAD: 'N$',
  USD: '$',
  EUR: '€',
  GBP: '£',
  ZAR: 'R',
  BWP: 'P'
};

interface CurrencyContextType {
  selectedCurrency: Currency;
  setSelectedCurrency: (currency: Currency) => void;
  rates: Record<string, number> | null;
  convertPrice: (nadAmount: number) => { value: number; symbol: string; approx: boolean };
  formatConverted: (nadAmount: number) => string;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [selectedCurrency, setSelectedCurrencyState] = useState<Currency>('NAD');
  const [rates, setRates] = useState<Record<string, number> | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('revio_currency');
    if (saved && currencySymbols.hasOwnProperty(saved)) {
      setSelectedCurrencyState(saved as Currency);
    }

    const fetchRates = async () => {
      try {
        const res = await fetch('/api/exchange-rates');
        if (res.ok) {
          const data = await res.json();
          if (data.rates) {
            setRates(data.rates);
          }
        }
      } catch (err) {
        console.error('Failed to fetch rates:', err);
      }
    };

    fetchRates();
  }, []);

  const setSelectedCurrency = (currency: Currency) => {
    setSelectedCurrencyState(currency);
    localStorage.setItem('revio_currency', currency);
  };

  const convertPrice = (nadAmount: number) => {
    if (selectedCurrency === 'NAD' || !rates || !rates[selectedCurrency]) {
      return { value: nadAmount, symbol: currencySymbols['NAD'], approx: false };
    }
    const rate = rates[selectedCurrency];
    return { 
      value: nadAmount * rate, 
      symbol: currencySymbols[selectedCurrency], 
      approx: true 
    };
  };

  const formatConverted = (nadAmount: number) => {
    const { value, symbol, approx } = convertPrice(nadAmount);
    
    const formattedValue = new Intl.NumberFormat('en-US', {
      maximumFractionDigits: 0
    }).format(value);

    if (approx) {
      return `≈ ${symbol}${formattedValue} ${selectedCurrency}`;
    }
    
    return `${symbol} ${formattedValue}`;
  };

  return (
    <CurrencyContext.Provider value={{
      selectedCurrency,
      setSelectedCurrency,
      rates,
      convertPrice,
      formatConverted
    }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (context === undefined) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
}
