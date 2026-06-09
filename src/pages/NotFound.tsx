import React from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="bg-ivory min-h-screen flex flex-col items-center justify-center p-4">
      <div className="text-center max-w-lg">
        <h1 className="font-serif text-6xl font-bold text-burgundy mb-4">404</h1>
        <h2 className="font-serif text-3xl font-bold text-charcoal mb-4">Page not found</h2>
        <p className="text-sm font-medium text-charcoal/70 mb-8 uppercase tracking-widest leading-relaxed">
          The page you're looking for doesn't exist or has been moved. Find what you're looking for by searching or browsing our categories.
        </p>
        
        <div className="relative mb-12">
          <input 
            type="text" 
            placeholder="Search products..." 
            className="w-full bg-white border border-charcoal/20 px-6 py-4 pr-12 text-sm focus:outline-none focus:border-gold shadow-sm"
          />
          <button className="absolute right-4 top-1/2 -translate-y-1/2 text-charcoal/50 hover:text-gold transition-colors">
            <Search className="w-5 h-5" />
          </button>
        </div>

        <div className="mb-12">
          <h3 className="text-xs font-bold text-charcoal uppercase tracking-widest mb-4">Popular Categories</h3>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/sarees" className="text-xs uppercase font-bold text-charcoal hover:text-burgundy border border-charcoal/10 bg-white px-4 py-2 hover:border-burgundy transition-all">Sarees</Link>
            <Link to="/jewellery" className="text-xs uppercase font-bold text-charcoal hover:text-burgundy border border-charcoal/10 bg-white px-4 py-2 hover:border-burgundy transition-all">Jewellery</Link>
            <Link to="/necklaces" className="text-xs uppercase font-bold text-charcoal hover:text-burgundy border border-charcoal/10 bg-white px-4 py-2 hover:border-burgundy transition-all">Necklaces</Link>
          </div>
        </div>
        
        <Link to="/" className="inline-block bg-charcoal text-white px-8 py-4 text-xs font-bold uppercase tracking-widest hover:bg-gold hover:text-charcoal transition-colors">
          Return to Homepage
        </Link>
      </div>
    </div>
  );
}
