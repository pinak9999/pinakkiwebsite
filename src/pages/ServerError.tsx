import React from 'react';
import { AlertTriangle, MessageCircle } from 'lucide-react';

export default function ServerError() {
  return (
    <div className="bg-ivory min-h-screen flex flex-col items-center justify-center p-4">
      <div className="text-center max-w-lg">
        <AlertTriangle className="w-16 h-16 text-burgundy mx-auto mb-6" />
        <h1 className="font-serif text-3xl font-bold text-charcoal mb-4">Something went wrong</h1>
        <p className="text-sm font-medium text-charcoal/70 mb-8 uppercase tracking-wide leading-relaxed">
          We're experiencing technical difficulties. Please try again later or contact our support team.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button onClick={() => window.location.reload()} className="bg-charcoal text-white px-8 py-4 text-xs font-bold uppercase tracking-widest hover:bg-gold hover:text-charcoal transition-colors">
            Try Again
          </button>
          <a href="https://wa.me/918459425251" target="_blank" rel="noopener noreferrer" className="bg-[#25D366] text-white px-8 py-4 text-xs font-bold uppercase tracking-widest hover:bg-[#128C7E] transition-colors flex items-center justify-center gap-2">
            <MessageCircle className="w-4 h-4" /> Contact via WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
