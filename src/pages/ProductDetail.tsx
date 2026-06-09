import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Heart, Share2, Star, ChevronRight, CheckCircle2, 
  Truck, ShieldCheck, ArrowRight, Minus, Plus, Search, MapPin, SearchCode, Eye,
  MessageCircle, Instagram, Link2
} from 'lucide-react';
import { ProductCard, Product } from '../components/ProductCard';
import PriceDisplay from '../components/PriceDisplay';
import { useCartStore } from '../store/useCartStore';
import SEO from '../components/SEO';

const MOCK_PRODUCT = {
  id: "prod-1",
  name: "Crimson Banarasi Silk Saree",
  fabric: "Pure Katan Silk",
  price: 34999,
  comparePrice: 45000,
  description: "Handwoven in the holy city of Varanasi, this Crimson Banarasi Silk Saree is a masterpiece of traditional Indian artisanship. Featuring intricate gold zari work in floral jal motifs, it's the perfect choice for bridal wear or grand festive occasions.",
  images: [
    "https://picsum.photos/seed/p1/800/1000",
    "https://picsum.photos/seed/p2/800/1000",
    "https://picsum.photos/seed/p3/800/1000",
    "https://picsum.photos/seed/p4/800/1000",
  ],
  rating: 4.8,
  reviewsCount: 24,
  stock: 12,
  isNew: true,
  isSale: true,
  slug: "crimson-banarasi-silk",
  weight: 0.8,
  variants: {
    colors: [{ name: "Crimson", hex: "#6B1E2E" }, { name: "Emerald", hex: "#047857" }, { name: "Midnight", hex: "#1e3a8a" }],
    sizes: ["Unstitched", "Stitched Blouse", "Readymade Saree"]
  }
};

const RELATED_PRODUCTS: Product[] = Array.from({ length: 4 }).map((_, i) => ({
  id: `rel-${i}`,
  name: `Handloom Saree ${i + 1}`,
  fabric: "Silk",
  price: 25000,
  image: `https://picsum.photos/seed/rel${i}/400/500`,
  rating: 4.8,
  slug: `handloom-saree-${i + 1}`,
}));

const REVIEWS = [
  { id: 1, name: "Priya S.", date: "12 May 2026", rating: 5, title: "Absolutely stunning!", body: "The zari work is even more beautiful in person. The silk is very soft and it drapes perfectly." },
  { id: 2, name: "Ayesha T.", date: "02 May 2026", rating: 4, title: "Beautiful color, slightly heavy", body: "The crimson color is exactly as pictured. It is a bit heavy, but expected for pure Katan silk with full zari jal." },
  { id: 3, name: "Meera V.", date: "18 Apr 2026", rating: 5, title: "Bridal perfection", body: "Wore this for my reception and received endless compliments. Authentic handloom." }
];

export default function ProductDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { addItem } = useCartStore();
  
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("description");
  const [selectedColor, setSelectedColor] = useState(MOCK_PRODUCT.variants.colors[0].name);
  const [selectedSize, setSelectedSize] = useState(MOCK_PRODUCT.variants.sizes[0]);
  const [pincode, setPincode] = useState("");
  const [deliveryEstimate, setDeliveryEstimate] = useState<string | null>(null);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  const [recentlyViewed, setRecentlyViewed] = useState<Product[]>([]);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>(RELATED_PRODUCTS);
  const reviewsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Fetch Smart Recommendations
    fetch('/api/recommendations/current-user')
      .then(res => res.json())
      .then(data => {
        if(data.recommendations && data.recommendations.length > 0) {
           // We map it to Product type, merging with some default values to avoid type errors
           setRelatedProducts(data.recommendations.map((r: any) => ({
             ...r,
             fabric: 'Silk',
             rating: 4.8
           })));
        }
      })
      .catch(console.error);

    // Simulated Recently Viewed loading from localStorage
    try {
      const stored = localStorage.getItem('recentlyViewed');
      if (stored) {
        setRecentlyViewed(JSON.parse(stored));
      } else {
        setRecentlyViewed(RELATED_PRODUCTS); // Fallback for aesthetic
      }
    } catch(e) {}
  }, []);

  const handleAddToCart = () => {
    addItem({
      id: `${MOCK_PRODUCT.id}-${selectedColor}-${selectedSize}`,
      productId: MOCK_PRODUCT.id,
      name: `${MOCK_PRODUCT.name} - ${selectedColor}`,
      image: MOCK_PRODUCT.images[0],
      price: MOCK_PRODUCT.price,
      quantity,
      weight: MOCK_PRODUCT.weight
    });
    alert("Added to cart successfully!");
  };

  const handleCheckPincode = (e: React.FormEvent) => {
    e.preventDefault();
    if(pincode.length === 6) {
      setDeliveryEstimate("Delivery by " + new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }));
    } else {
      setDeliveryEstimate("Please enter a valid 6-digit Pincode.");
    }
  };

  const handleScrollToReviews = (e: React.MouseEvent) => {
    e.preventDefault();
    reviewsRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="bg-ivory min-h-screen pt-4 pb-20">
      <SEO 
        title={`${MOCK_PRODUCT.name} | ₹${MOCK_PRODUCT.price} | ${MOCK_PRODUCT.fabric} | Neelu Vora Fashion`}
        description={MOCK_PRODUCT.description}
        image={MOCK_PRODUCT.images[0]}
        url={`/products/${MOCK_PRODUCT.slug}`}
        structuredData={{
          "@context": "https://schema.org/",
          "@type": "Product",
          "name": MOCK_PRODUCT.name,
          "image": MOCK_PRODUCT.images[0],
          "description": MOCK_PRODUCT.description,
          "brand": {
            "@type": "Brand",
            "name": "Neelu Vora Fashion"
          },
          "offers": {
            "@type": "Offer",
            "url": `https://neeluvorafashion.com/products/${MOCK_PRODUCT.slug}`,
            "priceCurrency": "INR",
            "price": MOCK_PRODUCT.price,
            "availability": MOCK_PRODUCT.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock"
          },
          "aggregateRating": {
            "@type": "AggregateRating",
            "ratingValue": MOCK_PRODUCT.rating,
            "reviewCount": MOCK_PRODUCT.reviewsCount
          }
        }}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumb */}
        <nav className="flex items-center text-[10px] sm:text-xs uppercase tracking-widest font-semibold text-charcoal/50 mb-8 py-4 border-b border-charcoal/10">
          <Link to="/" className="hover:text-gold transition-colors">Home</Link>
          <ChevronRight className="w-3 h-3 mx-2" />
          <Link to="/sarees" className="hover:text-gold transition-colors">Sarees</Link>
          <ChevronRight className="w-3 h-3 mx-2" />
          <span className="text-charcoal truncate">{MOCK_PRODUCT.name}</span>
        </nav>

        {/* Product Top Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-16 mb-20">
          
          {/* Left: Image Gallery */}
          <div className="flex flex-col-reverse md:flex-row gap-4 h-full">
            {/* Thumbnails */}
            <div className="flex md:flex-col gap-3 overflow-x-auto md:overflow-visible w-full md:w-24 flex-shrink-0 hide-scrollbar">
              {MOCK_PRODUCT.images.map((img, i) => (
                <button 
                  key={i} 
                  onClick={() => setActiveImageIndex(i)}
                  className={`w-20 h-24 md:w-full md:h-32 flex-shrink-0 border transition-all duration-300 ${activeImageIndex === i ? 'border-burgundy' : 'border-transparent hover:border-gold'}`}
                >
                  <img src={img} alt={`Thumbnail ${i}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
            
            {/* Main Image */}
            <div className="flex-1 bg-white relative group overflow-hidden cursor-zoom-in" onClick={() => setIsLightboxOpen(true)}>
              <img 
                src={MOCK_PRODUCT.images[activeImageIndex]} 
                alt={MOCK_PRODUCT.name} 
                className="w-full h-[60vh] md:h-full object-cover transition-transform duration-700 hover:scale-125 origin-center"
              />
              <div className="absolute top-4 left-4 flex flex-col gap-2">
                {MOCK_PRODUCT.isNew && <span className="bg-white text-charcoal text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 shadow-md">New Arrival</span>}
                {MOCK_PRODUCT.isSale && <span className="bg-burgundy text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 shadow-md">Sale</span>}
              </div>
              <button className="absolute bottom-4 left-4 bg-white/90 backdrop-blur text-charcoal px-4 py-2 text-[10px] font-bold uppercase tracking-widest shadow-sm flex items-center gap-2 hover:bg-gold hover:text-white transition-colors">
                <Eye className="w-4 h-4" /> View in 360°
              </button>
            </div>
          </div>

          {/* Right: Product Info */}
          <div className="flex flex-col">
            <div className="mb-6">
              <div className="flex flex-wrap gap-2 mb-3">
                <span className="text-[10px] bg-charcoal/5 px-2.5 py-1 uppercase tracking-widest font-bold text-charcoal">{MOCK_PRODUCT.fabric}</span>
                <span className="text-[10px] bg-charcoal/5 px-2.5 py-1 uppercase tracking-widest font-bold text-charcoal">Wedding</span>
                <span className="text-[10px] bg-charcoal/5 px-2.5 py-1 uppercase tracking-widest font-bold text-charcoal">Blouse Piece Included</span>
              </div>
              <h1 className="font-serif text-3xl md:text-4xl lg:text-5xl font-bold text-burgundy mb-4 leading-tight">
                {MOCK_PRODUCT.name}
              </h1>
              
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-1 cursor-pointer group" onClick={handleScrollToReviews}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={`w-4 h-4 ${i < Math.floor(MOCK_PRODUCT.rating) ? 'fill-gold text-gold' : 'text-charcoal/20'}`} />
                  ))}
                  <span className="text-xs font-semibold mx-2 text-charcoal/70">{MOCK_PRODUCT.rating}</span>
                  <span className="text-xs font-bold uppercase tracking-widest text-burgundy border-b border-transparent group-hover:border-burgundy transition-colors pb-0.5">
                    ({MOCK_PRODUCT.reviewsCount} Reviews)
                  </span>
                </div>
              </div>
            </div>

            <div className="mb-4 flex items-center gap-3 flex-wrap">
              <PriceDisplay priceInINR={MOCK_PRODUCT.price} className="text-3xl font-semibold text-charcoal tracking-tight" />
              {MOCK_PRODUCT.comparePrice && (
                <PriceDisplay priceInINR={MOCK_PRODUCT.comparePrice} className="text-lg text-charcoal/40 line-through" showSubtext={false} />
              )}
              <span className="text-[10px] uppercase tracking-widest text-charcoal/50 font-bold ml-2">Incl. of all taxes</span>
            </div>

            <p className="text-sm text-charcoal/80 leading-relaxed mb-8 hidden md:block">
              {MOCK_PRODUCT.description}
            </p>

            {/* Colors */}
            <div className="mb-6">
              <h4 className="text-xs font-bold uppercase tracking-widest text-charcoal mb-3 flex items-center gap-2">
                Color: <span className="text-charcoal/60">{selectedColor}</span>
              </h4>
              <div className="flex gap-3">
                {MOCK_PRODUCT.variants.colors.map(c => (
                  <button 
                    key={c.name}
                    title={c.name}
                    onClick={() => setSelectedColor(c.name)}
                    className={`w-10 h-10 rounded-full border-2 transition-all ${selectedColor === c.name ? 'border-burgundy p-0.5' : 'border-transparent'}`}
                  >
                    <span className="block w-full h-full rounded-full border border-charcoal/10" style={{ backgroundColor: c.hex }} />
                  </button>
                ))}
              </div>
            </div>

            {/* Sizes */}
            <div className="mb-8">
              <div className="flex justify-between items-center mb-3">
                <h4 className="text-xs font-bold uppercase tracking-widest text-charcoal">Options</h4>
                <button className="text-[10px] font-bold uppercase tracking-widest text-burgundy underline hover:text-gold">Size Guide</button>
              </div>
              <div className="flex flex-wrap gap-3">
                {MOCK_PRODUCT.variants.sizes.map(s => (
                  <button 
                    key={s}
                    onClick={() => setSelectedSize(s)}
                    className={`px-4 py-2 border text-xs font-bold uppercase tracking-widest transition-colors
                      ${selectedSize === s ? 'border-burgundy bg-burgundy/5 text-burgundy' : 'border-charcoal/20 text-charcoal hover:border-charcoal/50'}
                    `}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity */}
            <div className="mb-8">
              <h4 className="text-xs font-bold uppercase tracking-widest text-charcoal mb-3">Quantity</h4>
              <div className="flex items-center w-32 h-12 border border-charcoal/20 bg-white">
                <button 
                  disabled={MOCK_PRODUCT.stock === 0}
                  onClick={() => setQuantity(Math.max(1, quantity - 1))} 
                  className={`flex-1 flex justify-center transition-colors ${MOCK_PRODUCT.stock === 0 ? 'text-charcoal/20 cursor-not-allowed' : 'text-charcoal/50 hover:text-charcoal'}`}
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className={`flex-1 text-center font-semibold ${MOCK_PRODUCT.stock === 0 ? 'text-charcoal/30' : 'text-charcoal'}`}>{MOCK_PRODUCT.stock === 0 ? 0 : quantity}</span>
                <button 
                  disabled={MOCK_PRODUCT.stock === 0}
                  onClick={() => setQuantity(Math.min(MOCK_PRODUCT.stock, quantity + 1))} 
                  className={`flex-1 flex justify-center transition-colors ${MOCK_PRODUCT.stock === 0 ? 'text-charcoal/20 cursor-not-allowed' : 'text-charcoal/50 hover:text-charcoal'}`}
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              {MOCK_PRODUCT.stock === 0 ? (
                <p className="text-[10px] font-bold uppercase tracking-widest mt-3 flex items-center gap-1.5 text-burgundy">
                  Sold Out
                </p>
              ) : (
                <p className={`text-[10px] font-bold uppercase tracking-widest mt-3 flex items-center gap-1.5 ${MOCK_PRODUCT.stock < 5 ? 'text-burgundy' : 'text-green-700'}`}>
                  <CheckCircle2 className="w-3.5 h-3.5" /> 
                  {MOCK_PRODUCT.stock < 5 ? `Only ${MOCK_PRODUCT.stock} left!` : 'In Stock'}
                </p>
              )}
            </div>

            {/* CTAs */}
            <div className="flex flex-col gap-3 mb-10 w-full">
              {MOCK_PRODUCT.stock > 0 ? (
                <>
                  <div className="flex gap-3">
                    <button 
                      onClick={handleAddToCart}
                      className="flex-[3] bg-burgundy text-white py-4 text-sm font-bold uppercase tracking-widest hover:bg-charcoal transition-colors shadow-lg shadow-burgundy/20"
                    >
                      Add To Cart
                    </button>
                    <button className="flex-1 bg-white border border-charcoal/20 flex items-center justify-center text-charcoal hover:bg-ivory hover:text-burgundy hover:border-burgundy transition-all duration-300 group" title="Add to Wishlist">
                      <Heart className="w-5 h-5 group-hover:scale-110 transition-transform" />
                    </button>
                  </div>
                  <button 
                    onClick={() => { handleAddToCart(); window.location.href='/checkout'; }}
                    className="w-full bg-gold text-charcoal py-4 text-sm font-bold uppercase tracking-widest hover:bg-ivory transition-colors border border-transparent hover:border-gold"
                  >
                    Buy It Now
                  </button>
                </>
              ) : (
                <>
                  <div className="bg-charcoal/5 p-4 border border-charcoal/10 flex flex-col gap-3">
                    <p className="text-xs font-bold uppercase tracking-widest text-charcoal">Notify when available</p>
                    <div className="flex">
                      <input type="email" placeholder="Your email address" className="flex-1 border border-charcoal/20 px-4 py-3 text-sm focus:outline-none focus:border-burgundy" />
                      <button className="bg-charcoal text-white px-4 text-xs font-bold uppercase tracking-widest hover:bg-burgundy transition-colors">Notify Me</button>
                    </div>
                  </div>
                </>
              )}
              
              <a 
                href={`https://wa.me/918459425251?text=${encodeURIComponent(`Hi! I'm interested in: ${MOCK_PRODUCT.name} (${window.location.href}) - Price: ₹${MOCK_PRODUCT.price}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-[#25D366] text-white flex items-center justify-center gap-2 py-4 text-sm font-bold uppercase tracking-widest hover:bg-[#128C7E] transition-colors shadow-lg shadow-[#25D366]/20"
              >
                Order on WhatsApp
              </a>
            </div>

            {/* Delivery Pincode */}
            <div className="mb-8 bg-charcoal/5 p-4 border border-charcoal/10">
              <h4 className="text-xs font-bold uppercase tracking-widest text-charcoal mb-3 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-gold" /> Check Delivery Eligibility
              </h4>
              <form onSubmit={handleCheckPincode} className="flex gap-2">
                <input 
                  type="text" 
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="Enter 6-digit Pincode"
                  className="flex-1 bg-white border border-charcoal/20 px-4 py-2 text-sm focus:outline-none focus:border-burgundy"
                />
                <button type="submit" className="bg-charcoal text-white px-4 py-2 text-xs font-bold uppercase tracking-widest hover:bg-burgundy transition-colors">
                  Check
                </button>
              </form>
              {deliveryEstimate && (
                <p className="text-xs text-charcoal/70 mt-3 font-semibold">{deliveryEstimate}</p>
              )}
            </div>

            {/* Highlights */}
            <div className="border-t border-b border-charcoal/10 py-6 mb-8 space-y-4">
              <div className="flex items-center gap-3">
                <Truck className="w-5 h-5 text-gold" strokeWidth={1.5} />
                <p className="text-xs font-semibold text-charcoal uppercase tracking-wider">Free Shipping across India</p>
              </div>
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-gold" strokeWidth={1.5} />
                <p className="text-xs font-semibold text-charcoal uppercase tracking-wider">Authentic Handloom Certification</p>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-gold" strokeWidth={1.5} />
                <p className="text-xs font-semibold text-charcoal uppercase tracking-wider">7 Days Hassle-Free Returns</p>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-widest text-charcoal/60 pt-4">
              <span>SKU: NVF-{MOCK_PRODUCT.id.toUpperCase()}</span>
              <div className="flex items-center gap-4">
                <span className="text-charcoal/40">Share:</span>
                <button className="hover:text-burgundy transition-colors"><MessageCircle className="w-4 h-4" /></button>
                <button className="hover:text-burgundy transition-colors"><Instagram className="w-4 h-4" /></button>
                <button className="hover:text-burgundy transition-colors"><Link2 className="w-4 h-4" /></button>
              </div>
            </div>

          </div>
        </div>

        {/* Below the Fold: Tabs */}
        <div className="mb-24 border-t border-charcoal/10">
          <div className="flex overflow-x-auto hide-scrollbar border-b border-charcoal/10">
            {["description", "details", "sizes", "shipping"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-6 px-8 text-xs font-bold uppercase tracking-widest transition-colors flex-shrink-0
                  ${activeTab === tab ? 'text-burgundy border-b-2 border-burgundy' : 'text-charcoal/50 hover:text-charcoal'}
                `}
              >
                {tab === "description" ? "The Story" : tab === "details" ? "Fabric & Care" : tab === "sizes" ? "Size Guide" : "Shipping & Returns"}
              </button>
            ))}
          </div>
          <div className="py-12 px-4 max-w-3xl">
            {activeTab === "description" && (
              <div className="prose prose-sm max-w-none text-charcoal/80 space-y-4 font-serif text-base leading-relaxed">
                <p>
                  This magnificent saree is a testament to the centuries-old weaving traditions of Varanasi. 
                  Each piece takes approximately 120 hours to weave by our master artisans on traditional pit looms.
                </p>
                <p>
                  The delicate floral jal motifs are inspired by Mughal architecture, intricately woven using fine 
                  metallic zari threads that catch the light beautifully. The deep crimson hue is universally flattering 
                  and holds deep cultural significance for auspicious occasions.
                </p>
              </div>
            )}
            {activeTab === "details" && (
              <div className="space-y-4 text-sm text-charcoal/80">
                <ul className="space-y-3 font-medium">
                  <li><span className="font-bold uppercase text-[10px] tracking-widest text-charcoal mr-2">Fabric:</span> Pure Katan Silk</li>
                  <li><span className="font-bold uppercase text-[10px] tracking-widest text-charcoal mr-2">Zari:</span> Tested Gold Zari</li>
                  <li><span className="font-bold uppercase text-[10px] tracking-widest text-charcoal mr-2">Length:</span> 5.5 Meters</li>
                  <li><span className="font-bold uppercase text-[10px] tracking-widest text-charcoal mr-2">Blouse:</span> Unstitched running blouse piece (80 cm)</li>
                  <li><span className="font-bold uppercase text-[10px] tracking-widest text-charcoal mr-2">Care:</span> Dry Clean Only. Store wrapped in pure cotton cloth.</li>
                </ul>
              </div>
            )}
            {activeTab === "sizes" && (
              <div className="space-y-4 text-sm text-charcoal/80 overflow-x-auto">
                 <table className="w-full text-left border-collapse min-w-[400px]">
                   <thead>
                     <tr className="border-b border-charcoal/20 text-xs uppercase tracking-widest text-charcoal">
                       <th className="py-3 font-bold">Size</th>
                       <th className="py-3 font-bold">Bust (in)</th>
                       <th className="py-3 font-bold">Waist (in)</th>
                       <th className="py-3 font-bold">Hip (in)</th>
                     </tr>
                   </thead>
                   <tbody>
                     {['XS', 'S', 'M', 'L', 'XL'].map((s, i) => (
                       <tr key={s} className="border-b border-charcoal/10">
                         <td className="py-3 font-bold">{s}</td>
                         <td className="py-3">{32 + (i*2)}</td>
                         <td className="py-3">{26 + (i*2)}</td>
                         <td className="py-3">{36 + (i*2)}</td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
                 <p className="text-xs text-charcoal/60 mt-4 italic">* Measurements are for stitched blouses. Unstitched fabric allows custom tailoring.</p>
              </div>
            )}
            {activeTab === "shipping" && (
              <div className="space-y-4 text-sm text-charcoal/80">
                <h5 className="font-bold text-charcoal mb-2">Domestic (India)</h5>
                <p>Free standard shipping on all orders. Delivery within 3-7 business days.</p>
                
                <h5 className="font-bold text-charcoal mt-6 mb-2">International</h5>
                <p>Express shipping available to USA, UK, UAE, Canada, and Australia via DHL/FedEx. Calculated at checkout. Delivery within 5-10 business days.</p>
                
                <h5 className="font-bold text-charcoal mt-6 mb-2">Returns</h5>
                <p>We accept returns within 7 days of delivery for domestic orders, provided the item is unworn with all tags intact. Handloom products bear subtle inconsistencies which are a hallmark of authentic hand weaving.</p>
              </div>
            )}
          </div>
        </div>

        {/* Customer Reviews */}
        <section ref={reviewsRef} className="mb-24 py-16 border-t border-charcoal/10 bg-white px-6 md:px-12 rounded-sm shadow-sm" id="reviews">
          <div className="flex flex-col md:flex-row gap-12">
            <div className="w-full md:w-1/3">
              <h3 className="font-serif text-3xl font-bold text-burgundy mb-6">Customer Reviews</h3>
              <div className="flex items-center gap-4 mb-8">
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={`w-5 h-5 ${i < Math.floor(MOCK_PRODUCT.rating) ? 'fill-gold text-gold' : 'text-charcoal/20'}`} />
                  ))}
                </div>
                <span className="text-xl font-bold text-charcoal">{MOCK_PRODUCT.rating} out of 5</span>
              </div>
              
              <div className="space-y-3 mb-8">
                {[5, 4, 3, 2, 1].map(stars => {
                  const count = stars === 5 ? 18 : stars === 4 ? 4 : stars === 3 ? 2 : 0;
                  const percent = Math.round((count / 24) * 100);
                  return (
                    <div key={stars} className="flex items-center gap-3">
                      <div className="text-xs font-bold uppercase tracking-widest text-charcoal/60 w-12">{stars} Star</div>
                      <div className="flex-1 h-2 bg-charcoal/10 rounded-full overflow-hidden">
                        <div className="h-full bg-gold" style={{ width: `${percent}%` }} />
                      </div>
                      <div className="text-xs font-bold text-charcoal/60 w-8 text-right">{count}</div>
                    </div>
                  );
                })}
              </div>

              <div className="pt-8 border-t border-charcoal/10">
                <h4 className="text-sm font-bold uppercase tracking-widest text-charcoal mb-4">Share your thoughts</h4>
                <button className="w-full bg-transparent border-2 border-burgundy text-burgundy py-3 text-xs font-bold uppercase tracking-widest hover:bg-burgundy hover:text-white transition-colors">
                  Write a Review
                </button>
              </div>
            </div>

            <div className="w-full md:w-2/3 space-y-8">
              {REVIEWS.map(review => (
                <div key={review.id} className="pb-8 border-b border-charcoal/10 last:border-0 last:pb-0">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={`w-3.5 h-3.5 ${i < review.rating ? 'fill-gold text-gold' : 'text-charcoal/20'}`} />
                      ))}
                    </div>
                    <span className="text-xs text-charcoal/40 font-semibold">{review.date}</span>
                  </div>
                  <h5 className="font-bold text-charcoal mb-2">{review.title}</h5>
                  <p className="text-sm text-charcoal/80 leading-relaxed mb-4">{review.body}</p>
                  <div className="text-xs font-bold uppercase tracking-widest text-charcoal/60 flex items-center gap-2">
                    {review.name} <CheckCircle2 className="w-3.5 h-3.5 text-green-700" /> <span className="text-[10px] text-green-700">Verified Buyer</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* You May Also Like */}
        <section className="mb-20">
          <div className="flex justify-between items-end mb-8 border-b border-charcoal/10 pb-4">
            <div>
               <h3 className="font-serif text-3xl font-bold text-burgundy">You May Also Like</h3>
               <p className="text-[13px] uppercase tracking-widest font-semibold text-charcoal/60 mt-1">Smart recommendations based on your style.</p>
            </div>
            <Link to="/sarees" className="items-center text-xs uppercase tracking-widest font-semibold text-burgundy hover:text-gold transition-colors hidden md:flex">
              View Collection <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>

        {/* Recently Viewed */}
        <section className="mb-20">
          <div className="flex items-end mb-8 border-b border-charcoal/10 pb-4">
            <h3 className="font-serif text-3xl font-bold text-burgundy">Recently Viewed</h3>
          </div>
          <div className="flex overflow-x-auto gap-4 sm:gap-6 pb-4 md:pb-0 snap-x hide-scrollbar">
            {recentlyViewed.slice(0,4).map(p => (
              <div key={p.id} className="snap-start min-w-[200px]">
                 <ProductCard product={p} />
              </div>
            ))}
          </div>
        </section>

      </div>

      {/* Lightbox Modal */}
      {isLightboxOpen && (
        <div className="fixed inset-0 z-[100] bg-charcoal/95 flex items-center justify-center p-4">
           <button onClick={() => setIsLightboxOpen(false)} className="absolute top-6 right-6 text-white hover:text-gold">
             <Plus className="w-8 h-8 rotate-45" />
           </button>
           <img src={MOCK_PRODUCT.images[activeImageIndex]} alt="Zoomed" className="max-h-[90vh] max-w-[90vw] object-contain" />
        </div>
      )}

    </div>
  );
}
