import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChevronRight, SlidersHorizontal, ChevronDown, Check, X, SearchX } from 'lucide-react';
import { ProductCard, Product } from '../components/ProductCard';

const MOCK_PRODUCTS: Product[] = Array.from({ length: 12 }).map((_, i) => ({
  id: `cat-prod-${i}`,
  name: `Premium Handwoven Saree ${i + 1}`,
  fabric: i % 2 === 0 ? "Banarasi Silk" : "Kanchipuram Silk",
  price: 15000 + (i * 2500),
  comparePrice: i % 3 === 0 ? 18000 + (i * 2500) : undefined,
  image: `https://picsum.photos/seed/cat${i}/500/700`,
  isSale: i % 3 === 0,
  isNew: i % 5 === 0,
  rating: 4.5 + (i % 5) * 0.1,
  slug: `premium-handwoven-saree-${i + 1}`,
}));

const CATEGORY_INFO: Record<string, { title: string; desc: string }> = {
  sarees: { title: "Silk Sarees", desc: "Discover our authentic collection of handwoven heritage sarees from master artisans." },
  jewellery: { title: "Designer Jewellery", desc: "Exquisite kundan and polki pieces crafted to perfection for your special occasions." },
  necklaces: { title: "Statement Necklaces", desc: "Bold, beautiful, and bespoke necklaces that become the centerpiece of any outfit." },
};

export default function CategoryList() {
  const { category } = useParams<{ category: string }>();
  const currentCategory = category && CATEGORY_INFO[category] ? category : "sarees";
  const { title, desc } = CATEGORY_INFO[currentCategory] || CATEGORY_INFO.sarees;

  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [selectedSort, setSelectedSort] = useState("Newest");
  
  // Filter states
  const [selectedFabrics, setSelectedFabrics] = useState<string[]>([]);
  const [selectedOccasions, setSelectedOccasions] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [priceRange, setPriceRange] = useState<number>(50000);

  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // In a real app, we would fetch here and passing filters/sort in query params
    const fetchProducts = async () => {
      setIsLoading(true);
      try {
        // MOCK FETCH DEBOUNCE
        setTimeout(() => {
          let filtered = [...MOCK_PRODUCTS];
          if (selectedFabrics.length > 0) {
            filtered = filtered.filter(p => selectedFabrics.includes(p.fabric.split(' ')[0]));
          }
          if (selectedSort === 'PriceLowHigh') filtered.sort((a,b) => a.price - b.price);
          if (selectedSort === 'PriceHighLow') filtered.sort((a,b) => b.price - a.price);
          if (selectedSort === 'Rating') filtered.sort((a,b) => b.rating - a.rating);
          
          setProducts(filtered);
          setIsLoading(false);
        }, 400);
      } catch (err) {
        setIsLoading(false);
      }
    };
    fetchProducts();
  }, [category, selectedSort, selectedFabrics, selectedOccasions, selectedColors, inStockOnly, priceRange]);

  const toggleFilter = (setFn: React.Dispatch<React.SetStateAction<string[]>>, item: string) => {
    setFn(prev => prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item]);
  };

  const removeFilter = (type: string, val: string) => {
    if (type === 'fabric') toggleFilter(setSelectedFabrics, val);
    if (type === 'occasion') toggleFilter(setSelectedOccasions, val);
    if (type === 'color') toggleFilter(setSelectedColors, val);
  };

  const clearAllFilters = () => {
    setSelectedFabrics([]);
    setSelectedOccasions([]);
    setSelectedColors([]);
    setInStockOnly(false);
    setPriceRange(50000);
  };

  return (
    <div className="bg-ivory min-h-screen pt-4 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumb & Header */}
        <div className="py-8 border-b border-charcoal/10 mb-8">
          <nav className="flex text-[10px] sm:text-xs uppercase tracking-widest font-semibold text-charcoal/50 mb-6">
            <Link to="/" className="hover:text-gold transition-colors">Home</Link>
            <ChevronRight className="w-4 h-4 mx-2" />
            <span className="text-charcoal">{title}</span>
          </nav>
          <div className="max-w-3xl">
            <h1 className="font-serif text-4xl sm:text-5xl font-bold text-burgundy mb-4">{title}</h1>
            <p className="text-charcoal/70 text-sm sm:text-base leading-relaxed">{desc}</p>
          </div>
        </div>

        {/* Layout: Sidebar + Grid */}
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          
          {/* Mobile Filters Toggle & Sort (Mobile View) */}
          <div className="w-full flex lg:hidden items-center justify-between border border-charcoal/10 p-3 bg-white">
            <button 
              onClick={() => setIsMobileFiltersOpen(true)}
              className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-charcoal"
            >
              <SlidersHorizontal className="w-4 h-4" /> Filters
            </button>
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase tracking-widest font-semibold text-charcoal/50">Sort by</span>
              <select 
                value={selectedSort}
                onChange={(e) => setSelectedSort(e.target.value)}
                className="text-sm font-bold uppercase tracking-widest text-charcoal bg-transparent appearance-none text-right outline-none"
              >
                <option value="Newest">Newest</option>
                <option value="PriceLowHigh">Price: Low-High</option>
                <option value="PriceHighLow">Price: High-Low</option>
              </select>
            </div>
          </div>

          {/* Desktop Sidebar / Mobile Bottom Sheet */}
          <aside className={`
            fixed inset-0 z-50 bg-charcoal/40 lg:bg-transparent lg:static lg:w-64 lg:block flex-shrink-0
            ${isMobileFiltersOpen ? 'block' : 'hidden'}
          `}>
            <div className={`
              absolute bottom-0 left-0 right-0 top-20 bg-ivory p-6 pt-8 overflow-y-auto rounded-t-2xl lg:rounded-none
              lg:static lg:bg-transparent lg:p-0 lg:overflow-visible transition-transform duration-300
              ${isMobileFiltersOpen ? 'translate-y-0' : 'translate-y-full lg:translate-y-0'}
            `}>
              <div className="flex justify-between items-center mb-6 lg:hidden">
                <h3 className="font-serif text-xl font-bold text-burgundy">Filters</h3>
                <button onClick={() => setIsMobileFiltersOpen(false)}><X className="w-6 h-6 text-charcoal" /></button>
              </div>

              {/* Filters Content */}
              <div className="space-y-8">
                
                {/* Price */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-widest text-charcoal mb-4 flex justify-between">
                    Price <ChevronDown className="w-4 h-4" />
                  </h4>
                  <div className="space-y-4">
                    <input 
                      type="range" min="500" max="50000" step="500"
                      value={priceRange} onChange={(e) => setPriceRange(Number(e.target.value))}
                      className="w-full accent-burgundy" 
                    />
                    <div className="flex justify-between text-xs font-medium text-charcoal/70">
                      <span>₹500</span>
                      <span>₹{priceRange.toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                {/* Fabric */}
                <div className="border-t border-charcoal/10 pt-6">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-charcoal mb-4 flex justify-between">
                    Fabric <ChevronDown className="w-4 h-4" />
                  </h4>
                  <div className="space-y-3">
                    {["Silk", "Cotton", "Georgette", "Chiffon", "Banarasi", "Kanjivaram", "Chanderi"].map((f) => {
                      const isActive = selectedFabrics.includes(f);
                      return (
                        <label key={f} className="flex items-center gap-3 cursor-pointer group" onClick={() => toggleFilter(setSelectedFabrics, f)}>
                          <div className={`w-4 h-4 border flex items-center justify-center ${isActive ? 'border-burgundy bg-burgundy' : 'border-charcoal/30 group-hover:border-gold'}`}>
                            {isActive && <Check className="w-3 h-3 text-white" />}
                          </div>
                          <span className="text-sm text-charcoal/80 group-hover:text-charcoal">{f}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Occasion */}
                <div className="border-t border-charcoal/10 pt-6">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-charcoal mb-4 flex justify-between">
                    Occasion <ChevronDown className="w-4 h-4" />
                  </h4>
                  <div className="space-y-3">
                    {["Wedding", "Festive", "Casual", "Party", "Office"].map((f) => {
                      const isActive = selectedOccasions.includes(f);
                      return (
                        <label key={f} className="flex items-center gap-3 cursor-pointer group" onClick={() => toggleFilter(setSelectedOccasions, f)}>
                          <div className={`w-4 h-4 border flex items-center justify-center ${isActive ? 'border-burgundy bg-burgundy' : 'border-charcoal/30 group-hover:border-gold'}`}>
                            {isActive && <Check className="w-3 h-3 text-white" />}
                          </div>
                          <span className="text-sm text-charcoal/80 group-hover:text-charcoal">{f}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Color */}
                <div className="border-t border-charcoal/10 pt-6">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-charcoal mb-4 flex justify-between">
                    Color <ChevronDown className="w-4 h-4" />
                  </h4>
                  <div className="flex flex-wrap gap-3">
                    {[
                      { name: "Burgundy", hex: "#6B1E2E" },
                      { name: "Emerald", hex: "#047857" },
                      { name: "Navy", hex: "#1e3a8a" },
                      { name: "Gold", hex: "#C9A84C" },
                      { name: "Ivory", hex: "#FAF7F2" },
                      { name: "Black", hex: "#1A1A1A" },
                    ].map((c) => {
                      const isActive = selectedColors.includes(c.name);
                      return (
                        <button 
                          key={c.name} 
                          onClick={() => toggleFilter(setSelectedColors, c.name)}
                          className={`w-8 h-8 rounded-full border hover:scale-110 transition-transform shadow-sm focus:ring-2 focus:ring-offset-2 focus:ring-burgundy flex items-center justify-center
                            ${isActive ? 'ring-2 ring-offset-2 ring-burgundy border-charcoal/50' : 'border-charcoal/10'}
                          `}
                          style={{ backgroundColor: c.name === "Ivory" ? "#FAF7F2" : c.hex }}
                          title={c.name}
                        >
                          {isActive && <Check className={`w-4 h-4 ${c.name === 'Ivory' ? 'text-charcoal' : 'text-white'}`} strokeWidth={3} />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Availability */}
                <div className="border-t border-charcoal/10 pt-6">
                  <label className="flex items-center gap-3 cursor-pointer group" onClick={() => setInStockOnly(!inStockOnly)}>
                    <div className={`w-4 h-4 border flex items-center justify-center ${inStockOnly ? 'border-burgundy bg-burgundy' : 'border-charcoal/30 group-hover:border-gold'}`}>
                       {inStockOnly && <Check className="w-3 h-3 text-white" />}
                    </div>
                    <span className="text-sm font-semibold uppercase tracking-widest text-charcoal/80 group-hover:text-charcoal">In Stock Only</span>
                  </label>
                </div>

              </div>

              {/* Mobile Apply Button */}
              <div className="mt-8 pt-6 border-t border-charcoal/10 lg:hidden relative pb-10">
                <button 
                  onClick={() => setIsMobileFiltersOpen(false)}
                  className="w-full bg-burgundy text-white py-4 text-sm font-bold uppercase tracking-widest"
                >
                  Apply Filters
                </button>
              </div>
            </div>
          </aside>

          {/* Product Grid Area */}
          <div className="flex-1 w-full">
            {/* Desktop Sort & Active Chips */}
            <div className="hidden lg:flex justify-between items-center mb-6">
              <span className="text-xs uppercase tracking-widest font-semibold text-charcoal/60">
                12 Products Found
              </span>
              <div className="flex items-center gap-3">
                <span className="text-xs uppercase tracking-widest font-semibold text-charcoal/50">Sort by</span>
                <select 
                  value={selectedSort}
                  onChange={(e) => setSelectedSort(e.target.value)}
                  className="text-xs font-bold uppercase tracking-widest text-charcoal bg-transparent border border-charcoal/20 px-3 py-2 outline-none cursor-pointer"
                >
                  <option value="Newest">Newest</option>
                  <option value="PriceLowHigh">Price: Low-High</option>
                  <option value="PriceHighLow">Price: High-Low</option>
                  <option value="Popularity">Most Popular</option>
                  <option value="Rating">Rating</option>
                </select>
              </div>
            </div>

            {/* Active Filters */}
            {(selectedFabrics.length > 0 || selectedOccasions.length > 0 || selectedColors.length > 0 || priceRange < 50000 || inStockOnly) && (
              <div className="flex flex-wrap gap-2 mb-6">
                {selectedFabrics.map(f => (
                  <span key={`f-${f}`} className="inline-flex items-center gap-1.5 bg-white border border-charcoal/10 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-charcoal">
                    {f} <X className="w-3 h-3 cursor-pointer hover:text-burgundy" onClick={() => removeFilter('fabric', f)} />
                  </span>
                ))}
                {selectedOccasions.map(f => (
                  <span key={`o-${f}`} className="inline-flex items-center gap-1.5 bg-white border border-charcoal/10 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-charcoal">
                    {f} <X className="w-3 h-3 cursor-pointer hover:text-burgundy" onClick={() => removeFilter('occasion', f)} />
                  </span>
                ))}
                {selectedColors.map(f => (
                  <span key={`c-${f}`} className="inline-flex items-center gap-1.5 bg-white border border-charcoal/10 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-charcoal">
                    {f} <X className="w-3 h-3 cursor-pointer hover:text-burgundy" onClick={() => removeFilter('color', f)} />
                  </span>
                ))}
                {priceRange < 50000 && (
                  <span className="inline-flex items-center gap-1.5 bg-white border border-charcoal/10 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-charcoal">
                    Up to ₹{priceRange.toLocaleString()} <X className="w-3 h-3 cursor-pointer hover:text-burgundy" onClick={() => setPriceRange(50000)} />
                  </span>
                )}
                {inStockOnly && (
                  <span className="inline-flex items-center gap-1.5 bg-white border border-charcoal/10 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-charcoal">
                    In Stock <X className="w-3 h-3 cursor-pointer hover:text-burgundy" onClick={() => setInStockOnly(false)} />
                  </span>
                )}
                <button onClick={clearAllFilters} className="text-[10px] font-bold uppercase tracking-widest text-burgundy hover:text-gold px-2">
                  Clear All
                </button>
              </div>
            )}

            {/* Grid */}
            {isLoading ? (
               <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 min-h-[50vh]">
                 {[1,2,3,4,5,6].map(i => (
                   <div key={i} className="animate-pulse bg-charcoal/5 aspect-[3/4] w-full" />
                 ))}
               </div>
            ) : products.length > 0 ? (
              <>
                <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
                  {products.map(product => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
                {/* Pagination / Load More */}
                <div className="mt-16 text-center">
                  <button className="bg-transparent border border-burgundy text-burgundy px-8 py-3 text-xs font-bold uppercase tracking-widest hover:bg-burgundy hover:text-white transition-colors">
                    Load More
                  </button>
                  <p className="text-[10px] uppercase tracking-widest text-charcoal/40 mt-4 font-semibold">
                    Showing {products.length} of {Math.max(products.length, 36)} products
                  </p>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center border border-charcoal/10 bg-white shadow-sm h-[50vh]">
                <SearchX className="w-12 h-12 text-charcoal/20 mb-4" />
                <h3 className="font-serif text-2xl font-bold text-burgundy mb-2">No master pieces found</h3>
                <p className="text-sm text-charcoal/60 max-w-md mb-8">
                  We couldn't find any weaves matching your exact selections. Try adjusting your filters or exploring our new arrivals.
                </p>
                <button 
                  onClick={clearAllFilters}
                  className="bg-burgundy text-white px-8 py-3.5 text-xs font-bold uppercase tracking-widest hover:bg-charcoal transition-colors"
                >
                  Clear All Filters
                </button>
              </div>
            )}

          </div>

        </div>
      </div>
    </div>
  );
}
