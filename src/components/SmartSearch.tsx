import React, { useState, useEffect, useRef } from 'react';
import { Search, Camera, X, ImageIcon, Loader2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Product } from './ProductCard';

export default function SmartSearch() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  
  const [visualSearchOpen, setVisualSearchOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [isVisualSearching, setIsVisualSearching] = useState(false);
  const [visualSearchAnalysis, setVisualSearchAnalysis] = useState<any>(null);

  const navigate = useNavigate();
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Debounced regular text search
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    const timer = setTimeout(() => {
      handleSearch(query);
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const handleSearch = async (searchQuery: string) => {
    setIsSearching(true);
    try {
      const res = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: searchQuery })
      });
      const data = await res.json();
      
      // Mock filtering based on processed query
      const mockDb: Product[] = [
        { id: "1", name: "Red Saree", fabric: "Silk", price: 15400, image: "https://picsum.photos/seed/n1/400/500", rating: 5, slug: "red-saree" },
        { id: "2", name: "Blue Wedding Saree", fabric: "Banarasi", price: 21500, image: "https://picsum.photos/seed/n2/400/500", rating: 4.8, slug: "blue-saree" },
        { id: "3", name: "Gold Necklace", fabric: "22k Gold", price: 32000, image: "https://picsum.photos/seed/n3/400/500", rating: 4.9, slug: "gold-necklace" },
      ];
      
      const q = data.processedQuery.toLowerCase();
      const filtered = mockDb.filter(p => p.name.toLowerCase().includes(q) || p.fabric.toLowerCase().includes(q) || q.includes('saree') || q.includes('red'));
      
      setResults(filtered);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSearching(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert("File size should be less than 5MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = async (e) => {
      const base64 = e.target?.result as string;
      setPreviewImage(base64);
      setVisualSearchAnalysis(null);
      await performVisualSearch(base64);
    };
    reader.readAsDataURL(file);
  };

  const performVisualSearch = async (imageString: string) => {
    setIsVisualSearching(true);
    try {
      // In a real app we would upload to Cloudinary first and pass URL
      const res = await fetch('/api/ai/visual-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl: imageString })
      });
      const data = await res.json();
      setVisualSearchAnalysis(data.analysis);
    } catch (e) {
      console.error(e);
      alert("Failed to analyze image. Please ensure you have configured OpenAI.");
    } finally {
      setIsVisualSearching(false);
    }
  };

  return (
    <div className="relative" ref={searchRef}>
      {/* Search Input Box */}
      <div className={`flex items-center transition-all duration-300 ${isOpen ? 'w-64 opacity-100' : 'w-10 opacity-100'}`}>
        {!isOpen && (
           <button onClick={() => setIsOpen(true)} className="w-10 h-10 flex items-center justify-center text-charcoal hover:text-burgundy transition-colors">
             <Search className="w-5 h-5" />
           </button>
        )}
        
        {isOpen && (
          <div className="flex w-full items-center border border-charcoal/20 bg-white rounded-sm pl-3 pr-1 py-1.5 shadow-sm">
            <Search className="w-4 h-4 text-charcoal/40" />
            <input 
              type="text" 
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search (e.g. lal shaadi saree)" 
              className="flex-1 bg-transparent px-2 text-sm outline-none w-full text-charcoal"
            />
            <button 
              onClick={() => { setVisualSearchOpen(true); setIsOpen(false); }}
              className="p-1.5 text-charcoal/40 hover:text-burgundy transition-colors"
              title="Search with Image"
            >
              <Camera className="w-4 h-4" />
            </button>
            <button 
              onClick={() => { setIsOpen(false); setQuery(''); }} 
              className="p-1.5 text-charcoal/40 hover:text-charcoal transition-colors ml-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Search Dropdown Results */}
      {isOpen && query.trim() !== '' && (
        <div className="absolute top-12 right-0 w-80 bg-white border border-charcoal/10 shadow-2xl z-50 rounded-sm overflow-hidden">
           <div className="bg-charcoal/5 px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-charcoal/50 flex justify-between">
             Search Results {isSearching && <Loader2 className="w-3 h-3 animate-spin inline ml-2" />}
           </div>
           
           <div className="max-h-96 overflow-y-auto">
             {results.length > 0 ? (
               results.map(product => (
                 <Link 
                   key={product.id} 
                   to={`/products/${product.slug}`} 
                   onClick={() => setIsOpen(false)}
                   className="flex items-center gap-3 p-3 hover:bg-charcoal/5 border-b border-charcoal/5"
                 >
                   <img src={product.image} alt={product.name} className="w-12 h-16 object-cover bg-charcoal/10" />
                   <div>
                     <h4 className="text-sm font-bold text-charcoal leading-tight line-clamp-1">{product.name}</h4>
                     <p className="text-xs text-burgundy font-semibold mt-1">₹{product.price.toLocaleString()}</p>
                   </div>
                 </Link>
               ))
             ) : (
               !isSearching && (
                 <div className="p-6 text-center text-charcoal/60 text-sm">
                   <p>No results for "{query}"</p>
                   <p className="text-xs mt-2 text-charcoal/40">Try "silk saree" or "bridal jewellery"</p>
                 </div>
               )
             )}
           </div>
        </div>
      )}

      {/* Visual Search Modal */}
      {visualSearchOpen && (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center p-4">
           {/* Backdrop */}
           <div className="absolute inset-0 bg-charcoal/80 backdrop-blur-sm" onClick={() => setVisualSearchOpen(false)}></div>
           
           <div className="bg-white max-w-2xl w-full rounded-md shadow-2xl relative z-10 flex flex-col max-h-[90vh] overflow-hidden">
             <div className="flex justify-between items-center p-4 border-b border-charcoal/10">
               <h3 className="font-serif text-2xl font-bold text-burgundy flex items-center gap-2">
                 <Camera className="w-6 h-6" /> Visual Search
               </h3>
               <button onClick={() => setVisualSearchOpen(false)}><X className="w-6 h-6 text-charcoal/50 hover:text-charcoal" /></button>
             </div>
             
             <div className="p-6 overflow-y-auto">
               {!previewImage ? (
                 <div className="border-2 border-dashed border-charcoal/20 bg-charcoal/5 rounded-sm p-12 text-center hover:border-burgundy transition-colors relative cursor-pointer">
                    <input type="file" accept="image/jpeg,image/png" onChange={handleImageUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
                    <ImageIcon className="w-12 h-12 text-charcoal/30 mx-auto mb-4" />
                    <p className="text-lg font-bold text-charcoal mb-2">Upload a photo</p>
                    <p className="text-sm text-charcoal/60">Upload a photo of a saree or jewellery you love — we'll find similar styles.</p>
                 </div>
               ) : (
                 <div className="flex flex-col md:flex-row gap-6">
                   <div className="w-full md:w-1/3">
                     <img src={previewImage} alt="Uploaded preview" className="w-full rounded-sm shadow-md" />
                     <button onClick={() => { setPreviewImage(null); setVisualSearchAnalysis(null); }} className="w-full mt-3 text-xs font-bold uppercase tracking-widest text-charcoal/50 hover:text-burgundy">
                       Upload Different Image
                     </button>
                   </div>
                   
                   <div className="w-full md:w-2/3">
                     {isVisualSearching ? (
                       <div className="h-full flex flex-col items-center justify-center text-center p-8 text-charcoal/60">
                         <Loader2 className="w-10 h-10 animate-spin text-burgundy mb-4" />
                         <p className="text-sm font-semibold animate-pulse">Our AI is analyzing the fabric, patterns, and colors...</p>
                       </div>
                     ) : visualSearchAnalysis ? (
                       <div className="space-y-4">
                         <div className="bg-charcoal/5 p-4 rounded-sm border border-charcoal/10">
                           <p className="text-sm text-charcoal/80 italic font-medium leading-relaxed">
                             "{visualSearchAnalysis.explanation || 'Analyzed successfully.'}"
                           </p>
                         </div>
                         
                         <div>
                           <h4 className="text-xs font-bold uppercase tracking-widest text-charcoal mb-3">Extracted Details</h4>
                           <div className="flex flex-wrap gap-2 text-xs">
                             <span className="bg-white border border-charcoal/20 px-2 py-1 rounded-sm"><span className="font-bold">Type:</span> {visualSearchAnalysis.type}</span>
                             <span className="bg-white border border-charcoal/20 px-2 py-1 rounded-sm"><span className="font-bold">Fabric:</span> {visualSearchAnalysis.fabric}</span>
                             <span className="bg-white border border-charcoal/20 px-2 py-1 rounded-sm"><span className="font-bold">Pattern:</span> {visualSearchAnalysis.pattern}</span>
                             <span className="bg-white border border-charcoal/20 px-2 py-1 rounded-sm"><span className="font-bold">Occasion:</span> {visualSearchAnalysis.occasion}</span>
                           </div>
                           <div className="flex flex-wrap gap-2 mt-2">
                             {visualSearchAnalysis.colors?.map((c: string) => (
                               <span key={c} className="bg-white border border-charcoal/20 px-2 py-1 text-[10px] uppercase font-bold text-burgundy rounded-sm flex items-center gap-1">
                                 {c}
                               </span>
                             ))}
                           </div>
                         </div>
                         
                         <div>
                           <h4 className="text-xs font-bold uppercase tracking-widest text-charcoal mt-6 mb-3 border-b border-charcoal/10 pb-2">We found these for you</h4>
                           <div className="grid grid-cols-2 gap-4">
                             {/* Mock filtered results */}
                             <div className="border border-charcoal/10 p-2 text-center group cursor-pointer hover:shadow-md transition-shadow">
                               <img src="https://picsum.photos/seed/vs1/300/400" className="w-full aspect-[3/4] object-cover mb-2" alt="Match 1" />
                               <h5 className="text-xs font-bold text-charcoal line-clamp-1">Similar Match Product</h5>
                               <p className="text-[10px] text-burgundy font-semibold mt-1">₹14,500</p>
                             </div>
                             <div className="border border-charcoal/10 p-2 text-center group cursor-pointer hover:shadow-md transition-shadow">
                               <img src="https://picsum.photos/seed/vs2/300/400" className="w-full aspect-[3/4] object-cover mb-2" alt="Match 2" />
                               <h5 className="text-xs font-bold text-charcoal line-clamp-1">Handwoven Saree</h5>
                               <p className="text-[10px] text-burgundy font-semibold mt-1">₹18,000</p>
                             </div>
                           </div>
                         </div>
                       </div>
                     ) : null}
                   </div>
                 </div>
               )}
             </div>
           </div>
        </div>
      )}
    </div>
  );
}
