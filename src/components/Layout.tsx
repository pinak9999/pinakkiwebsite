import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from "motion/react";
import { Link, Outlet } from 'react-router-dom';
import { 
  Search, 
  Heart, 
  User as UserIcon, 
  ShoppingBag, 
  Menu, 
  X,
  Instagram,
  Facebook,
  MessageCircle,
  Gift,
  Download,
  WifiOff
} from "lucide-react";
import { useCartStore } from "../store/useCartStore";
import { CartDrawer } from './CartDrawer';

import SmartSearch from './SmartSearch';

import CurrencySwitcher from './CurrencySwitcher';
import { useCurrencyStore, CurrencyCode } from '../store/useCurrencyStore';

export default function Layout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { getTotalItems, setCartDrawerOpen } = useCartStore();
  const { currency, setCurrency } = useCurrencyStore();
  const [showCurrencySuggestion, setShowCurrencySuggestion] = useState(false);
  const [suggestedCurrency, setSuggestedCurrency] = useState<CurrencyCode | null>(null);

  // PWA states
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallPrompt, setShowInstallPrompt] = useState(false);

  useEffect(() => {
    // Online/Offline detection
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // PWA Install Prompt
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      // Logic: Show after '3rd visit' logic or just immediately for demo
      const visits = parseInt(localStorage.getItem('nv_visits') || '0');
      localStorage.setItem('nv_visits', (visits + 1).toString());
      
      if (visits >= 2 && !localStorage.getItem('nv_pwa_dismissed')) {
        setShowInstallPrompt(true);
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Currency Detection
    const hasDetectedCurrency = localStorage.getItem('currency_detected');
    if (!hasDetectedCurrency) {
      fetch('https://ipapi.co/json/')
        .then(res => res.json())
        .then(data => {
          const countryCurrency = data.currency;
          const supported: CurrencyCode[] = ['INR', 'USD', 'GBP', 'AED', 'CAD', 'AUD', 'SGD'];
          if (supported.includes(countryCurrency as CurrencyCode) && countryCurrency !== 'INR') {
            setSuggestedCurrency(countryCurrency as CurrencyCode);
            setShowCurrencySuggestion(true);
          }
          localStorage.setItem('currency_detected', 'true');
        })
        .catch(console.error);
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then((choiceResult: any) => {
        if (choiceResult.outcome === 'accepted') {
          console.log('User accepted the install prompt');
        } else {
          console.log('User dismissed the install prompt');
        }
        setDeferredPrompt(null);
        setShowInstallPrompt(false);
      });
    }
  };

  const dismissInstallPrompt = () => {
    setShowInstallPrompt(false);
    localStorage.setItem('nv_pwa_dismissed', 'true');
  };

  return (
    <div className="min-h-screen bg-ivory text-charcoal font-sans selection:bg-gold/30 flex flex-col">
      {/* OFFLINE BANNER */}
      {isOffline && (
        <div className="bg-charcoal text-white text-xs sm:text-sm py-3 px-4 text-center font-bold flex items-center justify-center gap-2">
          <WifiOff className="w-4 h-4" /> You're offline. Your cart is saved and will sync when you reconnect.
        </div>
      )}

      {/* 1. ANNOUNCEMENT BAR */}
      <div className="bg-burgundy text-gold text-xs sm:text-sm py-2 overflow-hidden relative">
        <div className="w-[200%] flex">
          <div className="animate-ticker flex whitespace-nowrap">
            {[1, 2, 3, 4].map((i) => (
              <span key={i} className="mx-12 font-medium tracking-wide">
                Free shipping across India above ₹999 <span className="mx-4 opacity-50">•</span> 
                International shipping available <span className="mx-4 opacity-50">•</span> 
                Authentic Indian handloom <span className="mx-4 opacity-50">•</span> 
                WhatsApp: +91-8459425251
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* 2. NAVBAR */}
      <header className="sticky top-0 z-50 bg-ivory/90 backdrop-blur-md border-b border-charcoal/10 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Mobile Menu Button */}
            <button onClick={() => setMobileMenuOpen(true)} className="lg:hidden text-charcoal hover:text-burgundy transition-colors">
              <Menu className="w-6 h-6" />
            </button>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex space-x-8">
              {['Home', 'Sarees', 'Jewellery', 'Necklaces', 'New Arrivals', 'Sale'].map((item) => (
                <Link key={item} to={item === 'Home' ? '/' : `/${item.toLowerCase().replace(' ', '-')}`} className="text-sm font-medium uppercase tracking-wider text-charcoal hover:text-burgundy transition-colors relative group">
                  {item}
                  <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-gold transition-all duration-300 group-hover:w-full"></span>
                </Link>
              ))}
            </nav>

            {/* Logo */}
            <Link to="/" className="text-center flex-shrink-0 cursor-pointer lg:absolute lg:left-1/2 lg:-translate-x-1/2">
              <h1 className="font-serif text-3xl font-bold tracking-tight text-burgundy">Neelu Vora</h1>
              <span className="font-serif italic text-gold text-xs tracking-[0.2em] uppercase">Fashion</span>
            </Link>

            {/* Icons */}
            <div className="flex items-center space-x-5 sm:space-x-6 relative">
              <CurrencySwitcher />
              <div className="hidden sm:block">
                <SmartSearch />
              </div>
              <button className="text-charcoal hover:text-burgundy transition-colors hidden sm:block">
                <Heart className="w-5 h-5" />
              </button>
              <button className="text-charcoal hover:text-burgundy transition-colors hidden sm:block">
                <UserIcon className="w-5 h-5" />
              </button>
              <button 
                className="text-charcoal hover:text-burgundy transition-colors relative flex items-center"
                onClick={() => setCartDrawerOpen(true)}
              >
                <ShoppingBag className="w-5 h-5" />
                <span className="absolute -top-1.5 -right-2 bg-gold text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {getTotalItems()}
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-charcoal/60 z-50 lg:hidden"
            />
            <motion.div 
              initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.3 }}
              className="fixed inset-y-0 left-0 w-4/5 max-w-sm bg-ivory z-50 p-6 flex flex-col shadow-2xl lg:hidden"
            >
              <div className="flex justify-between items-center mb-10">
                <div className="text-left">
                  <h2 className="font-serif text-xl font-bold text-burgundy">Neelu Vora</h2>
                  <span className="font-serif italic text-gold text-xs tracking-[0.2em] uppercase">Fashion</span>
                </div>
                <button onClick={() => setMobileMenuOpen(false)}><X className="w-6 h-6 text-charcoal hover:text-burgundy" /></button>
              </div>

              <div className="mb-8 z-50">
                <SmartSearch />
              </div>

              <nav className="flex flex-col space-y-6">
                {['Home', 'Sarees', 'Jewellery', 'Necklaces', 'New Arrivals', 'Sale'].map((item) => (
                  <Link key={item} to={item === 'Home' ? '/' : `/${item.toLowerCase().replace(' ', '-')}`} onClick={() => setMobileMenuOpen(false)} className="text-lg font-serif font-medium text-charcoal hover:text-burgundy">{item}</Link>
                ))}
              </nav>
              <div className="mt-auto pt-8 border-t border-charcoal/10 flex gap-6">
                <Link to="/login" className="flex items-center gap-2 text-sm text-charcoal" onClick={() => setMobileMenuOpen(false)}>
                  <UserIcon className="w-5 h-5" /> Account
                </Link>
                <Link to="/wishlist" className="flex items-center gap-2 text-sm text-charcoal" onClick={() => setMobileMenuOpen(false)}>
                  <Heart className="w-5 h-5" /> Wishlist
                </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <main className="flex-1">
        <Outlet />
      </main>

      <CartDrawer />

      {/* Currency Suggestion Toast */}
      <AnimatePresence>
        {showCurrencySuggestion && suggestedCurrency && (
          <motion.div 
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.95 }}
            className="fixed bottom-6 right-6 bg-white border border-charcoal/10 shadow-2xl z-50 p-6 flex flex-col gap-4 max-w-sm rounded-sm"
          >
            <div className="flex justify-between items-start">
              <div>
                <h4 className="font-serif text-lg font-bold text-burgundy mb-1">Update Currency?</h4>
                <p className="text-xs text-charcoal/70 leading-relaxed">
                  We noticed you're browsing from a different region. Want to view prices in <span className="font-bold text-charcoal">{suggestedCurrency}</span>?
                </p>
              </div>
              <button 
                onClick={() => setShowCurrencySuggestion(false)}
                className="text-charcoal/40 hover:text-charcoal pl-2"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex gap-3">
              <button 
                onClick={() => {
                  setCurrency(suggestedCurrency);
                  setShowCurrencySuggestion(false);
                }}
                className="flex-1 bg-burgundy text-white text-xs font-bold uppercase tracking-widest py-2.5 transition-colors hover:bg-charcoal"
              >
                Switch to {suggestedCurrency}
              </button>
              <button 
                onClick={() => setShowCurrencySuggestion(false)}
                className="flex-1 border border-charcoal/20 text-charcoal text-xs font-bold uppercase tracking-widest py-2.5 transition-colors hover:bg-charcoal/5"
              >
                Keep INR
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PWA Install Banner */}
      <AnimatePresence>
        {showInstallPrompt && (
          <motion.div 
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 bg-white shadow-2xl z-[100] border-t-4 border-burgundy p-5 rounded-sm"
          >
            <div className="flex gap-4 items-start">
              <div className="w-12 h-12 bg-burgundy/10 flex items-center justify-center rounded-full shrink-0 text-burgundy">
                <Download className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-serif font-bold text-burgundy text-lg">Install Neelu Vora App for faster shopping!</h4>
                <p className="text-xs text-charcoal/70 mt-1 mb-4 leading-relaxed">Shop sarees, get faster checkouts, and receive price drop alerts.</p>
                <div className="flex gap-3">
                  <button onClick={handleInstallClick} className="bg-burgundy text-white text-xs font-bold uppercase tracking-widest px-4 py-2 hover:bg-charcoal transition-colors">
                    Install App
                  </button>
                  <button onClick={dismissInstallPrompt} className="text-charcoal/50 text-xs font-bold uppercase tracking-widest px-4 py-2 hover:text-charcoal transition-colors">
                    Not Now
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 13. FOOTER */}
      <footer className="bg-ivory border-t border-charcoal/10 pt-20 pb-10 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 lg:gap-8 mb-16">
            
            <div className="lg:col-span-2 space-y-6">
              <div>
                <h4 className="font-serif text-3xl font-bold text-burgundy mb-1">Neelu Vora</h4>
                <span className="font-serif italic text-gold text-xs tracking-[0.2em] uppercase">Fashion</span>
              </div>
              <p className="text-sm text-charcoal/70 leading-relaxed max-w-sm">
                Premium handloom sarees and bespoke heritage jewellery. Authentically crafted in India, worn across the globe.
              </p>
              <div className="flex gap-4 pt-4">
                <a href="#" className="w-10 h-10 rounded-full border border-charcoal/20 flex items-center justify-center text-charcoal hover:bg-burgundy hover:text-white hover:border-burgundy transition-all">
                  <Instagram className="w-4 h-4" />
                </a>
                <a href="#" className="w-10 h-10 rounded-full border border-charcoal/20 flex items-center justify-center text-charcoal hover:bg-burgundy hover:text-white hover:border-burgundy transition-all">
                  <Facebook className="w-4 h-4" />
                </a>
                <a href="#" className="w-10 h-10 rounded-full border border-charcoal/20 flex items-center justify-center text-charcoal hover:bg-burgundy hover:text-white hover:border-burgundy transition-all">
                  <MessageCircle className="w-4 h-4" />
                </a>
              </div>
            </div>

            <div>
              <h5 className="text-xs font-bold uppercase tracking-widest text-charcoal mb-6">Shop</h5>
              <ul className="space-y-4 text-sm text-charcoal/70">
                <li><Link to="/sarees" className="hover:text-gold transition-colors font-medium">Silk Sarees</Link></li>
                <li><Link to="/jewellery" className="hover:text-gold transition-colors font-medium">Designer Jewellery</Link></li>
                <li><Link to="/necklaces" className="hover:text-gold transition-colors font-medium">Statement Necklaces</Link></li>
                <li><Link to="/new-arrivals" className="hover:text-gold transition-colors font-medium">New Arrivals</Link></li>
                <li><Link to="/sale" className="hover:text-gold transition-colors font-medium">Special Sale</Link></li>
              </ul>
            </div>

            <div>
              <h5 className="text-xs font-bold uppercase tracking-widest text-charcoal mb-6">Help</h5>
              <ul className="space-y-4 text-sm text-charcoal/70">
                <li><a href="#" className="hover:text-gold transition-colors font-medium">Track Order</a></li>
                <li><a href="#" className="hover:text-gold transition-colors font-medium">Shipping & Delivery</a></li>
                <li><Link to="/returns" className="hover:text-gold transition-colors font-medium text-charcoal hover:text-burgundy">Returns & Exchanges</Link></li>
                <li><a href="#" className="hover:text-gold transition-colors font-medium">FAQ</a></li>
                <li><a href="#" className="hover:text-gold transition-colors font-medium">Contact Us</a></li>
              </ul>
            </div>

            <div>
              <h5 className="text-xs font-bold uppercase tracking-widest text-charcoal mb-6">Info</h5>
              <ul className="space-y-4 text-sm text-charcoal/70">
                <li><Link to="/refer-and-earn" className="hover:text-gold transition-colors font-medium text-burgundy"><Gift className="w-3.5 h-3.5 inline mr-1" /> Refer & Earn</Link></li>
                <li><a href="#" className="hover:text-gold transition-colors font-medium">About Us</a></li>
                <li><a href="#" className="hover:text-gold transition-colors font-medium">Our Artisans</a></li>
                <li><a href="#" className="hover:text-gold transition-colors font-medium">Journal & Blog</a></li>
                <li><a href="#" className="hover:text-gold transition-colors font-medium">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-gold transition-colors font-medium">Terms of Service</a></li>
              </ul>
            </div>

          </div>

          <div className="border-t border-charcoal/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-6 text-[11px] uppercase tracking-wider font-semibold text-charcoal/50">
            <p>&copy; {new Date().getFullYear()} NEELU VORA FASHION. MADE WITH LOVE IN INDIA.</p>
            <div className="flex flex-wrap justify-center gap-4 items-center opacity-80">
              <span className="font-mono bg-charcoal/5 px-2.5 py-1.5 rounded-sm">Razorpay</span>
              <span className="font-mono bg-charcoal/5 px-2.5 py-1.5 rounded-sm">Stripe</span>
              <span className="font-mono bg-charcoal/5 px-2.5 py-1.5 rounded-sm">UPI</span>
              <span className="font-mono bg-charcoal/5 px-2.5 py-1.5 rounded-sm">Visa</span>
              <span className="font-mono bg-charcoal/5 px-2.5 py-1.5 rounded-sm">Mastercard</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
