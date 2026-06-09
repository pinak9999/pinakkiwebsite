import React, { useState, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, UploadCloud, X, Star, Plus, Minus, Info, Settings,
  Eye, Save, Image as ImageIcon, CheckCircle2, ChevronRight
} from 'lucide-react';
// @ts-ignore
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

const CATEGORIES = ['Sarees', 'Jewellery', 'Necklaces', 'Earrings', 'Bangles'];
const FABRICS = ['Silk', 'Cotton', 'Georgette', 'Chiffon', 'Banarasi', 'Kanjivaram', 'Chanderi', 'Linen', 'Organza', 'Other'];
const OCCASIONS = ['Wedding', 'Festive', 'Casual', 'Party', 'Office', 'Haldi', 'Mehendi'];

export default function AdminProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = id && id !== 'new';

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    category: '',
    shortDescription: '',
    fullDescription: '',
    status: 'Active',
    featured: false,
    
    // Pricing
    mrp: 0,
    sellingPrice: 0,
    internationalPricing: false,
    usdPrice: 0,
    
    // Inventory
    sku: '',
    stock: 0,
    lowStockAlert: 5,
    weight: 0,
    hsnCode: '',

    // Specific details
    fabric: '',
    blouseIncluded: 'No',
    sareeLength: '5.5m',
    originState: '',
    washCare: [] as string[],
    
    // SEO
    metaTitle: '',
    metaDescription: ''
  });

  const [images, setImages] = useState([
    { url: 'https://images.unsplash.com/photo-1605557202138-1647895521e1?w=400&h=400&fit=crop', id: '1', isPrimary: true }
  ]);

  const [hasVariants, setHasVariants] = useState(false);
  const [colors, setColors] = useState<{name: string, hex: string}[]>([]);
  const [sizes, setSizes] = useState<string[]>([]);
  const [newColorName, setNewColorName] = useState('');
  const [newColorHex, setNewColorHex] = useState('#6B1E2E');
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);

  const handleInputChange = (e: any) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));

    if (name === 'name' && !isEdit) {
      setFormData(prev => ({ ...prev, slug: value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') }));
    }
  };

  const handleDescriptionChange = (content: string) => {
    setFormData(prev => ({ ...prev, fullDescription: content }));
  };

  const generateAIDescription = async () => {
    if (!formData.name || !formData.category) {
      alert("Please enter Product Name and Category first.");
      return;
    }
    
    setIsGeneratingAI(true);
    try {
      const res = await fetch('/api/ai/generate-description', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          category: formData.category,
          fabric: formData.fabric || 'Unknown',
          occasion: 'Various', // Just a default placeholder
          colors: 'Various',   // Placeholder
          price: formData.sellingPrice || formData.mrp || 0
        })
      });
      
      if (!res.ok) throw new Error('Failed to generate');
      const data = await res.json();
      
      setFormData(prev => ({
        ...prev,
        shortDescription: data.shortDescription || prev.shortDescription,
        fullDescription: data.fullDescription || prev.fullDescription,
        metaTitle: data.metaTitle || prev.metaTitle,
        metaDescription: data.metaDescription || prev.metaDescription
      }));
    } catch (err) {
      console.error(err);
      alert('Failed to generate description with AI. Using OpenAI requires valid API key setup.');
    } finally {
      setIsGeneratingAI(false);
    }
  };

  const calculateDiscount = () => {
    if (formData.mrp > 0 && formData.sellingPrice > 0 && formData.mrp > formData.sellingPrice) {
      return Math.round(((formData.mrp - formData.sellingPrice) / formData.mrp) * 100);
    }
    return 0;
  };

  const handleDragOver = (e: React.DragEvent) => e.preventDefault();
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (images.length >= 8) return alert('Maximum 8 images allowed.');
    // Mock image add
    setImages([...images, { url: 'https://images.unsplash.com/photo-1599643478524-fb66f70d00f8?w=400&h=400&fit=crop', id: Math.random().toString(), isPrimary: images.length === 0 }]);
  };

  const addColor = () => {
    if (newColorName) {
      setColors([...colors, { name: newColorName, hex: newColorHex }]);
      setNewColorName('');
    }
  };

  const toggleSize = (size: string) => {
    if (sizes.includes(size)) {
      setSizes(sizes.filter(s => s !== size));
    } else {
      setSizes([...sizes, size]);
    }
  };

  const handleSave = (status: string) => {
    alert(`Product saved as ${status}!`);
    navigate('/admin/products');
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-24 relative min-h-[calc(100vh-80px)]">
      <div className="flex items-center gap-2 mb-2">
        <Link to="/admin/products" className="text-charcoal/50 hover:text-burgundy">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <h1 className="font-serif text-3xl font-bold text-charcoal">
          {isEdit ? 'Edit Product' : 'Add New Product'}
        </h1>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Main Content Column */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Section 1: Basic Info */}
          <div className="bg-white border border-charcoal/10 rounded-sm shadow-sm p-6 relative">
            <div className="flex justify-between items-center mb-6 border-b border-charcoal/10 pb-3">
              <h2 className="text-xs font-bold uppercase tracking-widest text-charcoal flex items-center gap-2">
                <Info className="w-4 h-4 text-burgundy" /> Basic Information
              </h2>
              <button 
                type="button"
                onClick={generateAIDescription}
                disabled={isGeneratingAI}
                className="flex items-center gap-2 bg-charcoal/5 border border-charcoal/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-burgundy hover:bg-burgundy hover:text-white transition-colors disabled:opacity-50"
              >
                {isGeneratingAI ? 'Generating...' : '✨ Generate with AI'}
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-charcoal/70 mb-2">Product Name *</label>
                <input 
                  type="text" name="name" value={formData.name} onChange={handleInputChange} 
                  className="w-full border border-charcoal/20 px-3 py-2 text-sm focus:outline-none focus:border-burgundy" 
                  placeholder="e.g. Crimson Banarasi Silk Saree"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-charcoal/70 mb-2 mt-4 text-[10px]">Slug</label>
                <input 
                  type="text" name="slug" value={formData.slug} onChange={handleInputChange} 
                  className="w-full border border-charcoal/20 px-3 py-2 text-sm focus:outline-none focus:border-burgundy font-mono bg-charcoal/5" 
                />
              </div>
              <div className="mb-4">
                <label className="block text-xs font-bold uppercase tracking-widest text-charcoal/70 mb-2 mt-4">Category *</label>
                <select name="category" value={formData.category} onChange={handleInputChange} className="w-full border border-charcoal/20 px-3 py-2 text-sm focus:outline-none focus:border-burgundy bg-white">
                  <option value="">Select Category</option>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="mb-4">
                <label className="block text-xs font-bold uppercase tracking-widest text-charcoal/70 mb-2 mt-4">Short Description (Max 160 chars)</label>
                <textarea 
                  name="shortDescription" value={formData.shortDescription} onChange={handleInputChange} maxLength={160}
                  className="w-full border border-charcoal/20 px-3 py-2 text-sm focus:outline-none focus:border-burgundy resize-none h-20"
                ></textarea>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-charcoal/70 mb-2 mt-4">Full Description</label>
                <div className="bg-white ql-custom-container">
                  <ReactQuill theme="snow" value={formData.fullDescription} onChange={handleDescriptionChange} className="h-48 mb-12" />
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Images */}
          <div className="bg-white border border-charcoal/10 rounded-sm shadow-sm p-6">
            <div className="flex justify-between items-center mb-6 border-b border-charcoal/10 pb-3">
              <h2 className="text-xs font-bold uppercase tracking-widest text-charcoal flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-burgundy" /> Media
              </h2>
              <span className="text-[10px] uppercase font-bold text-charcoal/50 tracking-widest">{images.length}/8 Images</span>
            </div>
            
            <div 
              onDragOver={handleDragOver} onDrop={handleDrop}
              className="border-2 border-dashed border-charcoal/20 hover:border-burgundy bg-charcoal/5 p-8 flex flex-col items-center justify-center transition-colors mb-6 cursor-pointer"
            >
              <UploadCloud className="w-8 h-8 text-charcoal/40 mb-3" />
              <p className="text-sm font-bold text-charcoal mb-1">Click or drag images here to upload</p>
              <p className="text-xs text-charcoal/50">Recommended size: 1080x1440px (JPG/PNG)</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {images.map((img, i) => (
                <div key={img.id} className="relative group border border-charcoal/10 aspect-[3/4] bg-charcoal/5">
                  <img src={img.url} alt={`Upload ${i}`} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-charcoal/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-2">
                    <div className="flex justify-between">
                      <button 
                        onClick={() => setImages(images.map(imgData => ({ ...imgData, isPrimary: imgData.id === img.id })))}
                        className={`p-1.5 rounded-full ${img.isPrimary ? 'bg-gold text-white' : 'bg-white/20 text-white hover:bg-gold'}`}
                      >
                        <Star className="w-3.5 h-3.5" />
                      </button>
                      <button 
                         onClick={() => setImages(images.filter(imgData => imgData.id !== img.id))}
                         className="p-1.5 rounded-full bg-red-500/80 text-white hover:bg-red-600"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  {img.isPrimary && (
                    <div className="absolute bottom-0 left-0 right-0 bg-gold/90 text-white text-[10px] font-bold uppercase tracking-widest text-center py-1">
                      Primary
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Section 5: Variants */}
          <div className="bg-white border border-charcoal/10 rounded-sm shadow-sm p-6">
            <div className="flex justify-between items-center mb-6 border-b border-charcoal/10 pb-3">
              <h2 className="text-xs font-bold uppercase tracking-widest text-charcoal flex items-center gap-2">
                <Settings className="w-4 h-4 text-burgundy" /> Variants
              </h2>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" checked={hasVariants} onChange={e => setHasVariants(e.target.checked)} />
                <div className="w-9 h-5 bg-charcoal/20 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-burgundy"></div>
              </label>
            </div>

            {hasVariants ? (
              <div className="space-y-6">
                {/* Colors */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-charcoal/70 mb-2">Options: Color</label>
                  <div className="flex gap-2 mb-3">
                    <input type="text" placeholder="Color Name" value={newColorName} onChange={e => setNewColorName(e.target.value)} className="w-[150px] border border-charcoal/20 px-3 py-2 text-sm focus:outline-none focus:border-burgundy" />
                    <input type="color" value={newColorHex} onChange={e => setNewColorHex(e.target.value)} className="w-10 border border-charcoal/20 h-9 p-0.5 cursor-pointer" />
                    <button type="button" onClick={addColor} className="bg-charcoal px-4 py-2 text-xs font-bold uppercase tracking-widest text-white hover:bg-burgundy transition-colors">Add</button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {colors.map((c, i) => (
                      <span key={i} className="flex items-center gap-2 border border-charcoal/10 px-3 py-1.5 text-xs text-charcoal font-semibold bg-charcoal/5 rounded-full">
                        <span className="w-3 h-3 rounded-full shadow-inner" style={{ backgroundColor: c.hex }}></span> {c.name}
                        <button onClick={() => setColors(colors.filter(col => col.name !== c.name))} className="text-charcoal/50 hover:text-red-500 ml-1"><X className="w-3.5 h-3.5" /></button>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Sizes */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-charcoal/70 mb-2">Options: Size</label>
                  <div className="flex flex-wrap gap-2">
                    {['Free Size', 'XS', 'S', 'M', 'L', 'XL', 'XXL', 'Custom'].map(size => (
                      <button 
                        key={size} type="button" onClick={() => toggleSize(size)}
                        className={`border px-4 py-2 text-xs font-bold uppercase tracking-widest transition-colors ${sizes.includes(size) ? 'border-burgundy bg-burgundy/5 text-burgundy' : 'border-charcoal/20 text-charcoal hover:border-burgundy'}`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Variant Matrix Preview */}
                {(colors.length > 0 || sizes.length > 0) && (
                  <div className="mt-6 border border-charcoal/20">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-charcoal/5 border-b border-charcoal/20">
                        <tr>
                          <th className="px-4 py-3 text-xs font-bold uppercase tracking-widest text-charcoal/60">Variant</th>
                          <th className="px-4 py-3 text-xs font-bold uppercase tracking-widest text-charcoal/60">Price</th>
                          <th className="px-4 py-3 text-xs font-bold uppercase tracking-widest text-charcoal/60">Stock</th>
                          <th className="px-4 py-3 text-xs font-bold uppercase tracking-widest text-charcoal/60">SKU</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(colors.length > 0 ? colors : [{name: 'Default', hex: ''}]).map(color => (
                          (sizes.length > 0 ? sizes : ['Default']).map(size => (
                            <tr key={`${color.name}-${size}`} className="border-b border-charcoal/10 last:border-0 hover:bg-charcoal/5">
                              <td className="px-4 py-3 font-semibold text-charcoal flex justify-start gap-2 items-center">
                                {color.hex && <span className="w-3 h-3 rounded-full" style={{backgroundColor: color.hex}}></span>}
                                {color.name !== 'Default' ? color.name : ''} {color.name !== 'Default' && size !== 'Default' ? '/' : ''} {size !== 'Default' ? size : ''}
                              </td>
                              <td className="px-4 py-2"><input type="number" defaultValue={formData.sellingPrice} className="w-24 border border-charcoal/20 px-2 py-1 text-sm bg-white" /></td>
                              <td className="px-4 py-2"><input type="number" defaultValue={0} className="w-20 border border-charcoal/20 px-2 py-1 text-sm bg-white" /></td>
                              <td className="px-4 py-2"><input type="text" placeholder="Auto-generated" className="w-full border border-charcoal/20 px-2 py-1 text-sm bg-charcoal/5" /></td>
                            </tr>
                          ))
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ) : (
               <p className="text-sm text-charcoal/60 italic">Enable variants to add different colors, sizes, or materials.</p>
            )}
          </div>
        </div>

        {/* Right Sidebar Column */}
        <div className="space-y-6">
          
          {/* Publishing */}
          <div className="bg-white border border-charcoal/10 rounded-sm shadow-sm p-6 space-y-4">
             <h2 className="text-xs font-bold uppercase tracking-widest text-charcoal flex items-center justify-between border-b border-charcoal/10 pb-3">
               Publishing
               <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" name="status" className="sr-only peer" checked={formData.status === 'Active'} onChange={(e) => setFormData(prev => ({...prev, status: e.target.checked ? 'Active' : 'Inactive'}))} />
                  <div className="w-9 h-5 bg-charcoal/20 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-green-600"></div>
                </label>
             </h2>
             <div className="flex items-center gap-2">
                 <input type="checkbox" name="featured" id="featured" checked={formData.featured} onChange={handleInputChange} className="accent-burgundy w-4 h-4" />
                 <label htmlFor="featured" className="text-sm font-bold text-charcoal">Featured Product</label>
             </div>
             <p className="text-xs text-charcoal/50">Featured products appear on the homepage collection showcase.</p>
          </div>

          {/* Pricing */}
          <div className="bg-white border border-charcoal/10 rounded-sm shadow-sm p-6 space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-widest text-charcoal border-b border-charcoal/10 pb-3 mb-4">Pricing</h2>
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-charcoal/70 mb-2">Original Price (MRP)</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal/50">₹</span>
                <input type="number" name="mrp" value={formData.mrp} onChange={handleInputChange} className="w-full pl-8 pr-3 py-2 text-sm border border-charcoal/20 focus:outline-none focus:border-burgundy" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-charcoal/70 mb-2">Selling Price</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal/50">₹</span>
                <input type="number" name="sellingPrice" value={formData.sellingPrice} onChange={handleInputChange} className="w-full pl-8 pr-3 py-2 text-sm border border-charcoal/20 focus:outline-none focus:border-burgundy font-bold text-charcoal" />
              </div>
            </div>
            {calculateDiscount() > 0 && (
              <div className="text-xs font-bold uppercase tracking-widest text-green-700 mt-2 bg-green-50 p-2 border border-green-200 inline-block">
                {calculateDiscount()}% Discount
              </div>
            )}
            
            <div className="pt-4 border-t border-charcoal/10 mt-4">
              <label className="flex items-center gap-2 mb-2 cursor-pointer">
                 <input type="checkbox" name="internationalPricing" checked={formData.internationalPricing} onChange={handleInputChange} className="accent-burgundy w-4 h-4" />
                 <span className="text-sm font-bold text-charcoal">Custom USD Price</span>
              </label>
              {formData.internationalPricing && (
                <div className="relative mt-2">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal/50">$</span>
                  <input type="number" name="usdPrice" value={formData.usdPrice} onChange={handleInputChange} className="w-full pl-8 pr-3 py-2 text-sm border border-charcoal/20 focus:outline-none focus:border-burgundy" placeholder="Auto-converted if empty" />
                </div>
              )}
            </div>
          </div>

          {/* Inventory */}
          {!hasVariants && (
            <div className="bg-white border border-charcoal/10 rounded-sm shadow-sm p-6 space-y-4">
              <h2 className="text-xs font-bold uppercase tracking-widest text-charcoal border-b border-charcoal/10 pb-3 mb-4">Inventory</h2>
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-charcoal/70 mb-2">SKU (Stock Keeping Unit)</label>
                <input type="text" name="sku" value={formData.sku} onChange={handleInputChange} className="w-full px-3 py-2 text-sm border border-charcoal/20 focus:outline-none focus:border-burgundy uppercase" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-charcoal/70 mb-2">Stock Qty</label>
                  <input type="number" name="stock" value={formData.stock} onChange={handleInputChange} className="w-full px-3 py-2 text-sm border border-charcoal/20 focus:outline-none focus:border-burgundy" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-charcoal/70 mb-2">Low Alert</label>
                  <input type="number" name="lowStockAlert" value={formData.lowStockAlert} onChange={handleInputChange} className="w-full px-3 py-2 text-sm border border-charcoal/20 focus:outline-none focus:border-burgundy text-red-700" />
                </div>
              </div>
            </div>
          )}

          {/* Shipping & GST */}
           <div className="bg-white border border-charcoal/10 rounded-sm shadow-sm p-6 space-y-4">
             <h2 className="text-xs font-bold uppercase tracking-widest text-charcoal border-b border-charcoal/10 pb-3 mb-4">Shipping & Tax</h2>
             <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-charcoal/70 mb-2">Weight (g)</label>
                  <input type="number" name="weight" value={formData.weight} onChange={handleInputChange} className="w-full px-3 py-2 text-sm border border-charcoal/20 focus:outline-none focus:border-burgundy" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-charcoal/70 mb-2">HSN Code</label>
                  <input type="text" name="hsnCode" value={formData.hsnCode} onChange={handleInputChange} className="w-full px-3 py-2 text-sm border border-charcoal/20 focus:outline-none focus:border-burgundy font-mono bg-charcoal/5" placeholder="e.g. 5208" />
                </div>
              </div>
            </div>

            {/* Indian Fashion Details */}
            <div className="bg-white border border-charcoal/10 rounded-sm shadow-sm p-6 space-y-4">
               <h2 className="text-xs font-bold uppercase tracking-widest text-charcoal border-b border-charcoal/10 pb-3 mb-4">Attributes</h2>
               <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-charcoal/70 mb-2">Primary Fabric</label>
                  <select name="fabric" value={formData.fabric} onChange={handleInputChange} className="w-full border border-charcoal/20 px-3 py-2 text-sm focus:outline-none focus:border-burgundy bg-white">
                    <option value="">Select Fabric</option>
                    {FABRICS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                  </select>
               </div>
               {formData.category === 'Sarees' && (
                 <>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-charcoal/70 mb-2 mt-4">Blouse Piece</label>
                    <select name="blouseIncluded" value={formData.blouseIncluded} onChange={handleInputChange} className="w-full border border-charcoal/20 px-3 py-2 text-sm focus:outline-none focus:border-burgundy bg-white">
                      <option value="No">No</option>
                      <option value="Yes - Unstitched">Yes - Unstitched</option>
                      <option value="Yes - Stitched">Yes - Stitched</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-charcoal/70 mb-2 mt-4">Length</label>
                    <input type="text" name="sareeLength" value={formData.sareeLength} onChange={handleInputChange} className="w-full border border-charcoal/20 px-3 py-2 text-sm focus:outline-none focus:border-burgundy" placeholder="e.g. 5.5m / 6.3m" />
                  </div>
                 </>
               )}
            </div>
            
            {/* SEO */}
            <div className="bg-white border border-charcoal/10 rounded-sm shadow-sm p-6 space-y-4">
              <h2 className="text-xs font-bold uppercase tracking-widest text-charcoal border-b border-charcoal/10 pb-3 mb-4">Search Engine Optimization (SEO)</h2>
              <div>
                 <label className="block text-xs font-bold uppercase tracking-widest text-charcoal/70 mb-2">Meta Title</label>
                 <input type="text" name="metaTitle" value={formData.metaTitle} onChange={handleInputChange} className="w-full px-3 py-2 text-sm border border-charcoal/20 focus:outline-none focus:border-burgundy" placeholder={formData.name || 'Title will autofill'} />
              </div>
              <div className="mt-4">
                 <label className="block text-xs font-bold uppercase tracking-widest text-charcoal/70 mb-2">Meta Description</label>
                 <textarea name="metaDescription" value={formData.metaDescription} onChange={handleInputChange} className="w-full px-3 py-2 text-sm border border-charcoal/20 focus:outline-none focus:border-burgundy resize-none h-20" placeholder={formData.shortDescription || 'Description will autofill'}></textarea>
              </div>
            </div>

        </div>
      </div>

      {/* Sticky Bottom Actions */}
      <div className="fixed bottom-0 right-0 left-0 lg:left-64 bg-white border-t border-charcoal/10 p-4 px-8 flex justify-between items-center z-50">
         <button className="text-sm font-bold text-red-600 hover:text-red-800 transition-colors uppercase tracking-widest hidden md:block">
           Discard Changes
         </button>
         <div className="flex gap-4 w-full md:w-auto">
            <button className="flex-1 md:flex-none flex justify-center items-center gap-2 bg-white border border-charcoal/30 px-6 py-3 text-xs font-bold uppercase tracking-widest text-charcoal hover:border-burgundy hover:text-burgundy transition-colors">
              <Eye className="w-4 h-4" /> Preview
            </button>
            <button onClick={() => handleSave('Draft')} className="flex-1 md:flex-none bg-charcoal/10 border border-charcoal/20 px-6 py-3 text-xs font-bold uppercase tracking-widest text-charcoal hover:bg-charcoal/20 transition-colors">
              Save as Draft
            </button>
            <button onClick={() => handleSave('Published')} className="flex-1 md:flex-none flex justify-center items-center gap-2 bg-burgundy text-white px-8 py-3 text-xs font-bold uppercase tracking-widest hover:bg-charcoal transition-colors shadow-lg shadow-burgundy/20">
              <Save className="w-4 h-4" /> Save & Publish
            </button>
         </div>
      </div>
    </div>
  );
}
