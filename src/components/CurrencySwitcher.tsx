import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown, Globe } from 'lucide-react';
import { useCurrencyStore, CurrencyCode, SYMBOLS } from '../store/useCurrencyStore';

export default function CurrencySwitcher() {
  const [isOpen, setIsOpen] = useState(false);
  const { currency, setCurrency } = useCurrencyStore();
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const currencies: CurrencyCode[] = ['INR', 'USD', 'GBP', 'AED', 'CAD', 'AUD', 'SGD'];

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 text-xs font-bold text-charcoal hover:text-burgundy transition-colors uppercase tracking-widest px-2 py-1 rounded-sm border border-transparent hover:border-charcoal/10"
      >
        <Globe className="w-3.5 h-3.5 text-gold" />
        {currency} 
        <ChevronDown className="w-3 h-3 opacity-60" />
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-32 bg-white rounded-sm shadow-xl border border-charcoal/10 z-50 overflow-hidden">
          <ul className="py-1">
            {currencies.map(code => (
              <li key={code}>
                <button
                  onClick={() => {
                    setCurrency(code);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2 text-xs font-bold uppercase tracking-widest flex items-center justify-between transition-colors
                    ${currency === code ? 'bg-burgundy/5 text-burgundy' : 'text-charcoal hover:bg-charcoal/5'}
                  `}
                >
                  <span>{code}</span>
                  <span className="opacity-50">{SYMBOLS[code]}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
