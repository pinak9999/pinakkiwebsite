import React from 'react';
import { useCurrencyStore, formatPrice } from '../store/useCurrencyStore';

interface PriceDisplayProps {
  priceInINR: number;
  className?: string;
  subtextClassName?: string;
  showSubtext?: boolean;
}

export default function PriceDisplay({ 
  priceInINR, 
  className = "", 
  subtextClassName = "text-[10px] text-charcoal/50 font-medium block mt-0.5",
  showSubtext = true 
}: PriceDisplayProps) {
  const { currency, exchangeRates } = useCurrencyStore();

  const formattedPrice = formatPrice(priceInINR, currency, exchangeRates);
  const isInternational = currency !== 'INR';

  return (
    <div className="inline-flex flex-col items-start leading-tight">
      <span className={className}>{formattedPrice}</span>
      {showSubtext && isInternational && (
        <span className={subtextClassName} title="Approximate Indian Rupee equivalent">
          Approx ₹{priceInINR.toLocaleString('en-IN')}
        </span>
      )}
    </div>
  );
}
