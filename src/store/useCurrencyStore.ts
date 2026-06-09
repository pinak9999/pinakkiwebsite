import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CurrencyCode = 'INR' | 'USD' | 'GBP' | 'AED' | 'CAD' | 'AUD' | 'SGD';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  rateToINR: number; // For INR to other currency conversion. (E.g. USD might be 0.012 -> 1 INR = 0.012 USD; actually 1 USD = 83 INR -> rateToINR = 83) Let's store rate as (1 Local = X INR). Easier: rate = value of 1 INR in that currency.
  // Wait, if INR is base. 1 INR = 1 INR
  // 1 INR = 0.012 USD
  // price in USD = price in INR * rateToINR
}

interface CurrencyState {
  currency: CurrencyCode;
  exchangeRates: Record<CurrencyCode, number>;
  setCurrency: (code: CurrencyCode) => void;
  setExchangeRates: (rates: Record<CurrencyCode, number>) => void;
}

const DEFAULT_RATES: Record<CurrencyCode, number> = {
  INR: 1,
  USD: 0.012,
  GBP: 0.0094,
  AED: 0.044,
  CAD: 0.016,
  AUD: 0.018,
  SGD: 0.016,
};

export const SYMBOLS: Record<CurrencyCode, string> = {
  INR: '₹',
  USD: '$',
  GBP: '£',
  AED: 'د.إ',
  CAD: '$',
  AUD: '$',
  SGD: '$',
};

export const useCurrencyStore = create<CurrencyState>()(
  persist(
    (set) => ({
      currency: 'INR',
      exchangeRates: DEFAULT_RATES,
      setCurrency: (code) => set({ currency: code }),
      setExchangeRates: (rates) => set({ exchangeRates: rates }),
    }),
    {
      name: "neelu-vora-currency-storage",
    }
  )
);

export const formatPrice = (priceInINR: number, currency: CurrencyCode, rates: Record<CurrencyCode, number>): string => {
  if (currency === 'INR') {
    return `₹${priceInINR.toLocaleString('en-IN')}`;
  }
  const rate = rates[currency] || DEFAULT_RATES[currency];
  const converted = priceInINR * rate;
  return `${SYMBOLS[currency]}${converted.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};
