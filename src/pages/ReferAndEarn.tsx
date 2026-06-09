import React, { useState, useEffect } from 'react';
import { Gift, Share2, Copy, CheckCircle2, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ReferAndEarn() {
  const [stats, setStats] = useState<any>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch('/api/referrals/stats', { method: 'POST' })
      .then(res => res.json())
      .then(data => setStats(data))
      .catch(console.error);
  }, []);

  const handleCopy = () => {
    if (stats?.code) {
      navigator.clipboard.writeText(`https://neeluvorafashion.com/ref/${stats.code}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleWhatsAppShare = () => {
    if (stats?.code) {
      const text = `Hi! I discovered gorgeous Indian ethnic wear at Neelu Vora Fashion. Use my referral link to get ₹150 off your first order! https://neeluvorafashion.com/ref/${stats.code}`;
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
    }
  };

  return (
    <div className="bg-ivory min-h-screen py-16 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header Hero */}
        <div className="bg-charcoal text-white rounded-sm overflow-hidden border border-charcoal/10 shadow-xl flex flex-col md:flex-row relative">
          <div className="p-8 md:p-12 flex-1 relative z-10">
            <div className="inline-flex items-center gap-2 bg-gold/20 text-gold px-3 py-1 text-[10px] uppercase font-bold tracking-widest rounded-sm mb-6 border border-gold/30">
              <Gift className="w-4 h-4" /> Rewards Program
            </div>
            <h1 className="font-serif text-3xl md:text-4xl font-bold mb-4">Give ₹150, Get ₹200</h1>
            <p className="text-sm md:text-base font-medium text-ivory/80 leading-relaxed max-w-md mb-8">
              Share your love for Neelu Vora Fashion. Give your friends ₹150 off their first order, and earn ₹200 in store credit when they purchase!
            </p>
            
            <div className="bg-white/10 backdrop-blur p-4 rounded-sm border border-white/20 inline-block w-full max-w-sm">
              <p className="text-[10px] uppercase font-bold tracking-widest text-ivory/60 mb-2">Your Unique Referral Link</p>
              <div className="flex gap-2">
                <div className="bg-white/90 text-charcoal px-3 py-2 text-sm font-mono font-bold flex-1 truncate rounded-sm">
                  {stats ? `neeluvorafashion.com/ref/${stats.code}` : 'Loading...'}
                </div>
                <button 
                  onClick={handleCopy}
                  className="bg-gold text-charcoal px-4 py-2 font-bold uppercase tracking-widest text-xs rounded-sm hover:bg-white transition-colors flex items-center justify-center shrink-0"
                >
                  {copied ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
              <button 
                onClick={handleWhatsAppShare}
                className="w-full mt-3 bg-[#25D366] text-white py-2 text-xs font-bold uppercase tracking-widest rounded-sm hover:bg-[#128C7E] transition-colors flex items-center justify-center gap-2"
              >
                <Share2 className="w-4 h-4" /> Share via WhatsApp
              </button>
            </div>
          </div>
          <div className="hidden md:block md:w-2/5 bg-burgundy relative">
            <img src="https://images.unsplash.com/photo-1610030469983-98e550d615ef?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" alt="Referral" className="w-full h-full object-cover opacity-80 mix-blend-overlay" />
          </div>
        </div>

        {/* Dashboard Stats */}
        {stats && (
          <div className="bg-white p-8 rounded-sm shadow-sm border border-charcoal/10">
            <h2 className="font-serif text-2xl font-bold text-charcoal mb-6 border-b border-charcoal/10 pb-4">Your Rewards Dashboard</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="p-4 bg-charcoal/5 rounded-sm border border-charcoal/5">
                <p className="text-[10px] uppercase font-bold tracking-widest text-charcoal/50 mb-1">Total Referrals</p>
                <p className="text-3xl font-bold text-charcoal">{stats.referrals}</p>
              </div>
              <div className="p-4 bg-yellow-50 rounded-sm border border-yellow-100">
                <p className="text-[10px] uppercase font-bold tracking-widest text-yellow-800/60 mb-1">Pending Purchases</p>
                <p className="text-3xl font-bold text-yellow-800">{stats.pending}</p>
              </div>
              <div className="p-4 bg-green-50 rounded-sm border border-green-100">
                <p className="text-[10px] uppercase font-bold tracking-widest text-green-800/60 mb-1 flex justify-between">
                  Earned Credits <TrendingUp className="w-3 h-3 text-green-600" />
                </p>
                <p className="text-3xl font-bold text-green-800">₹{stats.earned}</p>
              </div>
              <div className="p-4 bg-charcoal/5 rounded-sm border border-charcoal/5">
                 <p className="text-[10px] uppercase font-bold tracking-widest text-charcoal/50 mb-1">Redeemed Credits</p>
                 <p className="text-3xl font-bold text-charcoal/80">₹{stats.redeemed}</p>
              </div>
            </div>
            
            <div className="mt-8 pt-6 border-t border-charcoal/10 flex justify-between items-center">
              <p className="text-xs text-charcoal/60 font-medium">Available to spend: <span className="font-bold text-lg text-burgundy ml-1">₹{stats.earned - stats.redeemed}</span></p>
              <Link to="/sarees" className="text-xs font-bold uppercase tracking-widest text-burgundy hover:text-gold border-b border-burgundy pb-0.5 hover:border-gold transition-colors">
                Shop Now
              </Link>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
