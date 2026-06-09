import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Link } from "react-router-dom";
import { 
  CheckCircle2,
  Globe2,
  RotateCcw,
  MessageCircle,
  Star,
  ArrowRight,
  ShieldCheck,
  Instagram,
  User as UserIcon
} from "lucide-react";
import { ProductCard, Product } from "../components/ProductCard";
import SEO from "../components/SEO";

// FAKE DATA / PLACEHOLDERS
const CATEGORIES = [
  { title: "Silk Sarees", image: "https://picsum.photos/seed/saree/600/800", count: 124 },
  { title: "Designer Jewellery", image: "https://picsum.photos/seed/jewel/600/800", count: 86 },
  { title: "Statement Necklaces", image: "https://picsum.photos/seed/neck/600/800", count: 42 },
];

const NEW_ARRIVALS: Product[] = [
  { id: "1", name: "Crimson Banarasi Silk", fabric: "Pure Katan Silk", price: 34999, comparePrice: 45000, image: "https://picsum.photos/seed/na1/400/500", isSale: true, rating: 5, slug: "crimson-banarasi-silk" },
  { id: "2", name: "Emerald Polki Choker", fabric: "22k Gold Plated", price: 21500, image: "https://picsum.photos/seed/na2/400/500", isNew: true, rating: 4.8, slug: "emerald-polki-choker" },
  { id: "3", name: "Midnight Blue Kanchipuram", fabric: "Kanchipuram Silk", price: 28900, image: "https://picsum.photos/seed/na3/400/500", rating: 4.9, slug: "midnight-blue-kanch" },
  { id: "4", name: "Kundan Heritage Bangles", fabric: "Gold & Uncut Diamonds", price: 15400, image: "https://picsum.photos/seed/na4/400/500", rating: 5, slug: "kundan-heritage-bangles" },
];

const BEST_SELLERS: Product[] = [
  { id: "5", name: "Royal Gold Organza", fabric: "Organza Silk", price: 18500, image: "https://picsum.photos/seed/bs1/400/500", rating: 4.7, slug: "royal-gold-organza" },
  { id: "6", name: "Antique Jadau Set", fabric: "Vintage Gold Tone", price: 32000, image: "https://picsum.photos/seed/bs2/400/500", rating: 5, slug: "antique-jadau-set" },
  { id: "7", name: "Peach Zardosi Lehenga", fabric: "Raw Silk", price: 45000, comparePrice: 50000, image: "https://picsum.photos/seed/bs3/400/500", isSale: true, rating: 4.9, slug: "peach-zardosi-lehenga" },
  { id: "8", name: "Pearl Drop Maang Tikka", fabric: "Brass & Basra Pearls", price: 4500, image: "https://picsum.photos/seed/bs4/400/500", rating: 4.6, slug: "pearl-drop-maang-tikka" },
];

const TESTIMONIALS = [
  { id: 1, name: "Priya S.", location: "Dubai", initials: "PS", rating: 5, text: "The Banarasi saree I ordered exceeded my expectations. The zari work is exquisite and it arrived perfectly packaged.", product: "Crimson Banarasi Silk" },
  { id: 2, name: "Aarohi M.", location: "London", initials: "AM", rating: 5, text: "Bought the Kundan choker for my wedding. I received so many compliments! True authentic Indian craftsmanship.", product: "Emerald Polki Choker" },
  { id: 3, name: "Neha K.", location: "Mumbai", initials: "NK", rating: 4, text: "Beautiful collection and very responsive team on WhatsApp. The delivery was fast.", product: "Royal Gold Organza" },
];

const INSTAGRAM_IMAGES = Array.from({ length: 6 }).map((_, i) => `https://picsum.photos/seed/insta${i}/400/400`);

export default function Home() {
  const [timeLeft, setTimeLeft] = useState({ days: 7, hours: 0, minutes: 0, seconds: 0 });
  const [email, setEmail] = useState("");
  const [newsletterStatus, setNewsletterStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        let { days, hours, minutes, seconds } = prev;
        seconds--;
        if (seconds < 0) { seconds = 59; minutes--; }
        if (minutes < 0) { minutes = 59; hours--; }
        if (hours < 0) { hours = 23; days--; }
        return { days, hours, minutes, seconds };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    
    setNewsletterStatus("loading");
    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (response.ok) {
        setNewsletterStatus("success");
        setEmail("");
        alert("Thank you for subscribing! Check your email for your 10% discount code.");
      } else {
        throw new Error("Failed to subscribe");
      }
    } catch (error) {
      console.error(error);
      setNewsletterStatus("error");
      alert("Something went wrong. Please try again.");
    }
  };

  return (
    <>
      <SEO 
        title="Neelu Vora Fashion | Authentic Sarees & Jewellery | Nallasopara"
        description="Shop handpicked sarees and premium jewellery directly from Indian artisans. Shipping worldwide."
        structuredData={{
          "@context": "https://schema.org",
          "@type": "Organization",
          "name": "Neelu Vora Fashion",
          "url": "https://neeluvorafashion.com",
          "logo": "https://neeluvorafashion.com/pwa-512x512.svg",
          "address": {
             "@type": "PostalAddress",
             "addressLocality": "Nallasopara",
             "addressCountry": "IN"
          }
        }}
      />
      {/* HERO SECTION */}
      <section className="relative h-[90vh] w-full flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1920&q=80" 
            alt="Indian woman in saree" 
            className="w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-charcoal/80 via-charcoal/40 to-transparent"></div>
        </div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="max-w-2xl text-white space-y-6"
          >
            <h2 className="font-serif text-5xl sm:text-6xl md:text-7xl font-bold leading-tight drop-shadow-lg">
              Wear the Art <br/>
              <span className="text-gold italic">of India</span>
            </h2>
            <p className="text-base sm:text-lg font-light tracking-wide text-ivory/90 max-w-lg drop-shadow-md">
              Handpicked sarees & jewellery from the heart of Indian craftsmanship. Now shipping worldwide.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <button className="bg-burgundy text-white px-8 py-3.5 text-sm uppercase tracking-[0.15em] font-semibold hover:bg-white hover:text-burgundy transition-colors text-center border-2 border-transparent hover:border-burgundy">
                Shop Sarees
              </button>
              <button className="border-2 border-gold text-gold px-8 py-3.5 text-sm uppercase tracking-[0.15em] font-semibold hover:bg-gold hover:text-white transition-colors text-center backdrop-blur-sm bg-charcoal/30">
                View Jewellery
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* TRUST BADGES BAR */}
      <div className="bg-white border-y border-charcoal/5 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div className="flex flex-col items-center justify-center space-y-2">
              <CheckCircle2 className="w-6 h-6 text-gold" strokeWidth={1.5} />
              <span className="text-[10px] md:text-xs uppercase tracking-wider font-semibold text-charcoal">Authentic Handloom</span>
            </div>
            <div className="flex flex-col items-center justify-center space-y-2">
              <Globe2 className="w-6 h-6 text-gold" strokeWidth={1.5} />
              <span className="text-[10px] md:text-xs uppercase tracking-wider font-semibold text-charcoal">Ships to 50+ Countries</span>
            </div>
            <div className="flex flex-col items-center justify-center space-y-2">
              <RotateCcw className="w-6 h-6 text-gold" strokeWidth={1.5} />
              <span className="text-[10px] md:text-xs uppercase tracking-wider font-semibold text-charcoal">Easy 7-Day Returns</span>
            </div>
            <div className="flex flex-col items-center justify-center space-y-2">
              <MessageCircle className="w-6 h-6 text-gold" strokeWidth={1.5} />
              <span className="text-[10px] md:text-xs uppercase tracking-wider font-semibold text-charcoal">WhatsApp Support</span>
            </div>
          </div>
        </div>
      </div>

      {/* CATEGORIES GRID */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h3 className="font-serif text-3xl md:text-4xl font-bold text-burgundy mb-4">Explore Our Collections</h3>
          <p className="text-sm text-charcoal/60 uppercase tracking-[0.15em] font-semibold">Curated for the modern connoisseur</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {CATEGORIES.map((cat, i) => (
            <motion.div 
              key={i}
              whileHover={{ y: -5 }}
              className="relative aspect-[4/5] overflow-hidden group cursor-pointer bg-charcoal/5"
            >
              <img src={cat.image} alt={cat.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-transparent to-transparent opacity-80 group-hover:opacity-90 transition-opacity"></div>
              <div className="absolute bottom-0 left-0 right-0 p-8 flex flex-col items-center text-center">
                <h4 className="font-serif text-ivory text-2xl font-bold mb-2">{cat.title}</h4>
                <p className="text-gold text-xs font-mono uppercase tracking-widest mb-6">{cat.count} Items</p>
                <div className="opacity-0 transform translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                  <span className="border-b border-ivory text-ivory text-xs uppercase tracking-widest pb-1 font-semibold">Shop Now</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FEATURED PRODUCTS — NEW ARRIVALS */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-10 border-b border-charcoal/10 pb-6">
            <div>
              <h3 className="font-serif text-3xl font-bold text-burgundy mb-2">New Arrivals</h3>
              <p className="text-[13px] uppercase tracking-widest font-semibold text-charcoal/60">Freshly woven masterpieces.</p>
            </div>
            <a href="#" className="hidden md:flex items-center text-xs uppercase tracking-widest font-semibold text-burgundy hover:text-gold transition-colors">
              View All <ArrowRight className="w-4 h-4 ml-2" />
            </a>
          </div>

          <div className="flex overflow-x-auto md:grid md:grid-cols-4 gap-6 pb-8 md:pb-0 snap-x">
            {NEW_ARRIVALS.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* SPECIAL OFFER BANNER */}
      <section className="my-16">
        <div className="w-full bg-gradient-to-r from-burgundy to-[#4A1520] py-20 px-4 object-cover relative overflow-hidden">
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at center, #ffffff 0%, transparent 100%)', backgroundSize: '20px 20px' }}></div>
          <div className="max-w-4xl mx-auto text-center space-y-10 relative z-10">
            <h3 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold text-ivory leading-tight drop-shadow-md">
              Festival Collection 2026 <br/>
              <span className="text-gold italic font-normal">Up to 40% Off</span>
            </h3>
            
            <div className="flex justify-center gap-4 sm:gap-8 text-ivory">
              <div className="flex flex-col items-center">
                <span className="font-serif text-4xl sm:text-5xl font-bold text-gold">{timeLeft.days}</span>
                <span className="text-[10px] sm:text-xs uppercase tracking-widest mt-2 font-semibold">Days</span>
              </div>
              <span className="font-serif text-4xl sm:text-5xl text-ivory/30">:</span>
              <div className="flex flex-col items-center">
                <span className="font-serif text-4xl sm:text-5xl font-bold text-gold">{timeLeft.hours.toString().padStart(2, '0')}</span>
                <span className="text-[10px] sm:text-xs uppercase tracking-widest mt-2 font-semibold">Hours</span>
              </div>
              <span className="font-serif text-4xl sm:text-5xl text-ivory/30">:</span>
              <div className="flex flex-col items-center">
                <span className="font-serif text-4xl sm:text-5xl font-bold text-gold">{timeLeft.minutes.toString().padStart(2, '0')}</span>
                <span className="text-[10px] sm:text-xs uppercase tracking-widest mt-2 font-semibold">Mins</span>
              </div>
              <span className="font-serif text-4xl sm:text-5xl text-ivory/30 hidden sm:block">:</span>
              <div className="flex flex-col items-center hidden sm:flex">
                <span className="font-serif text-4xl sm:text-5xl font-bold text-gold">{timeLeft.seconds.toString().padStart(2, '0')}</span>
                <span className="text-[10px] sm:text-xs uppercase tracking-widest mt-2 font-semibold">Secs</span>
              </div>
            </div>

            <div className="pt-4">
              <button className="bg-gold text-burgundy px-10 py-4 text-sm uppercase tracking-[0.15em] font-bold hover:bg-ivory transition-colors shadow-xl">
                Shop The Collection
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* BEST SELLERS */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-10 border-b border-charcoal/10 pb-6">
            <div>
              <h3 className="font-serif text-3xl font-bold text-burgundy mb-2">Our Bestsellers</h3>
              <p className="text-[13px] uppercase tracking-widest font-semibold text-charcoal/60">The most loved pieces by our patrons.</p>
            </div>
            <a href="#" className="hidden md:flex items-center text-xs uppercase tracking-widest font-semibold text-burgundy hover:text-gold transition-colors">
              View All <ArrowRight className="w-4 h-4 ml-2" />
            </a>
          </div>
          <div className="flex overflow-x-auto md:grid md:grid-cols-4 gap-6 pb-8 md:pb-0 snap-x">
            {BEST_SELLERS.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* RECOMMENDED FOR YOU */}
      <section className="py-16 bg-ivory">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-10 border-b border-charcoal/10 pb-6">
            <div>
              <h3 className="font-serif text-3xl font-bold text-burgundy mb-2">Recommended For You</h3>
              <p className="text-[13px] uppercase tracking-widest font-semibold text-charcoal/60">Curated based on your browsing history.</p>
            </div>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Using best sellers slightly modified to mock AI recs */}
            {BEST_SELLERS.slice().reverse().map((product) => (
              <ProductCard key={`rec-${product.id}`} product={{ ...product, isSale: false, isNew: false }} />
            ))}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="py-20 bg-white border-y border-charcoal/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: ShieldCheck, title: "Handloom Certified", desc: "100% authentic silkmark certified weaves from Varanasi and Kanchipuram." },
              { icon: UserIcon, title: "Direct from Weavers", desc: "No middlemen. Fair wages ensuring the craft stays alive for generations." },
              { icon: Globe2, title: "International Shipping", desc: "Fast, insured delivery to USA, UK, Canada, UAE via premium courier partners." },
              { icon: RotateCcw, title: "Easy Returns", desc: "7-day seamless return policy for domestic orders with zero hassle." }
            ].map((feature, i) => (
              <div key={i} className="bg-ivory p-8 text-center border border-charcoal/5 hover:border-gold/30 hover:shadow-lg transition-all duration-300">
                <div className="inline-flex items-center justify-center w-14 h-14 bg-white rounded-full mb-6 text-burgundy shadow-sm">
                  <feature.icon className="w-6 h-6" strokeWidth={1.5} />
                </div>
                <h4 className="font-serif text-lg font-bold text-charcoal mb-3">{feature.title}</h4>
                <p className="text-sm text-charcoal/60 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* NRI / INTERNATIONAL SECTION */}
      <section className="bg-charcoal py-20 text-white relative overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img src="https://images.unsplash.com/photo-1542314831-294c6d376c64?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80" alt="Indian Festival" className="w-full h-full object-cover opacity-20" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <h2 className="font-serif text-4xl md:text-5xl font-bold mb-4 text-gold">Ship to your desh — wherever you are.</h2>
          <p className="text-sm md:text-base font-medium tracking-wide text-ivory/80 max-w-2xl mx-auto mb-10 leading-relaxed uppercase">
            We deliver the finest weaves and authentic Indian jewellery to the USA, UK, Canada, Australia, UAE, and beyond.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
             <div className="bg-white/10 backdrop-blur border border-gold/20 p-6 rounded-sm text-left">
               <h3 className="text-ivory font-bold uppercase tracking-widest text-sm mb-2 opacity-90">Gift to India</h3>
               <p className="text-xs text-ivory/70 leading-relaxed mb-4">Send a saree or a beautiful set to family back home in India with a personalized gift note.</p>
               <button className="text-[10px] uppercase font-bold text-gold tracking-widest border-b border-gold/40 hover:border-gold pb-0.5 transition-colors">Learn More</button>
             </div>
             <div className="bg-white/10 backdrop-blur border border-gold/20 p-6 rounded-sm text-left">
               <h3 className="text-ivory font-bold uppercase tracking-widest text-sm mb-2 opacity-90">Festival Gift Guide</h3>
               <p className="text-xs text-ivory/70 leading-relaxed mb-4">Discover what to gift your family in India for Diwali, Navratri, or upcoming weddings.</p>
               <Link to="/sarees" className="text-[10px] uppercase font-bold text-gold tracking-widest border-b border-gold/40 hover:border-gold pb-0.5 transition-colors">Explore Collections</Link>
             </div>
             <div className="bg-white/10 backdrop-blur border border-gold/20 p-6 rounded-sm text-left">
               <h3 className="text-ivory font-bold uppercase tracking-widest text-sm mb-2 opacity-90">WhatsApp Orders</h3>
               <p className="text-xs text-ivory/70 leading-relaxed mb-4">Need help choosing? Prefer to order directly? We assist our international clients via WhatsApp.</p>
               <a href="https://wa.me/918459425251" target="_blank" rel="noopener noreferrer" className="text-[10px] uppercase font-bold text-gold tracking-widest border-b border-gold/40 hover:border-gold pb-0.5 transition-colors">Message Us</a>
             </div>
          </div>
          
          <div className="flex justify-center items-center gap-6 mt-12 opacity-60">
             <span className="font-bold text-sm tracking-widest uppercase">Trusted in:</span>
             <span className="font-serif italic text-lg">Dubai</span>
             <span className="w-1.5 h-1.5 rounded-full bg-gold"></span>
             <span className="font-serif italic text-lg">London</span>
             <span className="w-1.5 h-1.5 rounded-full bg-gold"></span>
             <span className="font-serif italic text-lg">Toronto</span>
             <span className="w-1.5 h-1.5 rounded-full bg-gold"></span>
             <span className="font-serif italic text-lg">New York</span>
          </div>
        </div>
      </section>

      {/* CUSTOMER TESTIMONIALS */}
      <section className="py-24 overflow-hidden bg-ivory">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h3 className="font-serif text-3xl md:text-4xl font-bold text-burgundy mb-4">Notes of Love</h3>
            <p className="text-sm text-charcoal/60 uppercase tracking-widest font-semibold">What our patrons worldwide have to say.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {TESTIMONIALS.map((review) => (
              <div key={review.id} className="bg-white p-8 border border-charcoal/10 relative hover:border-gold/30 transition-colors shadow-sm">
                <div className="flex items-center gap-1 mb-6 text-gold">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={`w-4 h-4 fill-gold text-gold`} />
                  ))}
                </div>
                <p className="text-sm italic text-charcoal/80 leading-relaxed mb-8">"{review.text}"</p>
                
                <div className="flex items-center gap-4 pt-6 border-t border-charcoal/5">
                  <div className="w-12 h-12 rounded-full bg-burgundy/5 text-burgundy flex items-center justify-center font-serif font-bold text-base uppercase tracking-wider">
                    {review.initials}
                  </div>
                  <div>
                    <h5 className="text-sm font-bold text-charcoal flex items-center gap-2">
                      {review.name}
                      <CheckCircle2 className="w-3.5 h-3.5 text-green-600" aria-label="Verified Purchase" />
                    </h5>
                    <p className="text-xs text-charcoal/50 mt-0.5">{review.location} • {review.product}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* INSTAGRAM GRID */}
      <section className="py-0">
        <div className="text-center py-12 bg-white">
          <h3 className="font-serif text-2xl md:text-3xl font-bold text-charcoal mb-3">As seen on Instagram</h3>
          <a href="#" className="text-gold uppercase tracking-widest text-xs font-bold hover:text-burgundy transition-colors flex items-center justify-center gap-2">
            <Instagram className="w-4 h-4" /> @neeluvorafashion
          </a>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-0">
          {INSTAGRAM_IMAGES.map((img, i) => (
            <div key={i} className="aspect-square relative group overflow-hidden">
              <img src={img} alt="Instagram post" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
              <div className="absolute inset-0 bg-burgundy/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Instagram className="w-8 h-8 text-ivory" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="bg-charcoal text-ivory py-24">
        <div className="max-w-3xl mx-auto px-4 text-center space-y-8">
          <h3 className="font-serif text-3xl md:text-5xl font-bold">Get 10% off your first order</h3>
          <p className="text-ivory/70 text-sm font-light tracking-wide">
            Join our insider list for exclusive access to new weave releases, private sales, and styling advice directly from Nallasopara.
          </p>
          
          <form onSubmit={handleNewsletter} className="flex flex-col sm:flex-row gap-0 max-w-lg mx-auto pt-4 shadow-2xl">
            <input 
              type="email" 
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address" 
              className="flex-1 bg-white/5 border border-white/20 px-6 py-4 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-gold transition-colors"
            />
            <button 
              type="submit" 
              disabled={newsletterStatus === "loading"}
              className="bg-gold text-charcoal px-8 py-4 text-sm uppercase tracking-widest font-bold hover:bg-ivory transition-colors disabled:opacity-70"
            >
              {newsletterStatus === "loading" ? "Subscribing..." : "Subscribe"}
            </button>
          </form>
        </div>
      </section>
    </>
  );
}
