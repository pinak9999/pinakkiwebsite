import React, { useState } from 'react';
import { Tag, Plus, Edit, Trash2, Copy, AlertCircle, Percent, IndianRupee, Sparkles, Loader2 } from 'lucide-react';

const MOCK_COUPONS = [
  { id: '1', code: 'WELCOME10', type: 'percentage', value: 10, maxDiscount: 1000, minOrder: 5000, usageLimit: 1000, used: 450, perUserLimit: 1, validFrom: '2026-01-01', validUntil: '2026-12-31', status: 'Active', appliesTo: 'All' },
  { id: '2', code: 'DIWALI2026', type: 'percentage', value: 20, maxDiscount: 5000, minOrder: 15000, usageLimit: 500, used: 500, perUserLimit: 1, validFrom: '2026-10-01', validUntil: '2026-11-15', status: 'Expired', appliesTo: 'All' },
  { id: '3', code: 'FLAT500', type: 'fixed', value: 500, maxDiscount: 500, minOrder: 3000, usageLimit: null, used: 120, perUserLimit: 1, validFrom: '2026-06-01', validUntil: '2026-07-31', status: 'Active', appliesTo: 'Sarees' },
];

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState(MOCK_COUPONS);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [suggestedCoupons, setSuggestedCoupons] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    code: '',
    type: 'percentage',
    value: '',
    minOrder: '',
    maxDiscount: '',
    usageLimit: '',
    perUserLimit: '1',
    validFrom: '',
    validUntil: '',
    appliesTo: 'All',
    status: 'Active'
  });

  const generateCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = 'NVF';
    for (let i = 0; i < 6; i++) {
       code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setFormData({ ...formData, code });
  };

  const handleChange = (e: any) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.code || !formData.value) return alert('Please fill in required fields');
    
    const newCoupon = {
      id: Math.random().toString(),
      ...formData,
      value: Number(formData.value),
      maxDiscount: formData.maxDiscount ? Number(formData.maxDiscount) : null,
      minOrder: formData.minOrder ? Number(formData.minOrder) : 0,
      usageLimit: formData.usageLimit ? Number(formData.usageLimit) : null,
      used: 0,
    } as any;

    setCoupons([newCoupon, ...coupons]);
    
    // Reset
    setFormData({
      code: '', type: 'percentage', value: '', minOrder: '', maxDiscount: '',
      usageLimit: '', perUserLimit: '1', validFrom: '', validUntil: '', appliesTo: 'All', status: 'Active'
    });
    alert('Coupon created successfully!');
  };

  const handleSuggestCoupons = async () => {
    setIsSuggesting(true);
    try {
      const res = await fetch('/api/ai/suggest-coupons', { method: 'POST' });
      if (!res.ok) throw new Error('API Error');
      const data = await res.json();
      if (data.coupons) {
        setSuggestedCoupons(data.coupons);
      }
    } catch (e) {
      alert("Failed to generate AI coupons. Make sure OpenAI is configured.");
    } finally {
      setIsSuggesting(false);
    }
  };

  const applySuggestedCoupon = (c: any) => {
    setFormData({
      code: c.code || '',
      type: c.type || 'percentage',
      value: c.value?.toString() || '',
      minOrder: c.minOrder?.toString() || '',
      maxDiscount: '',
      usageLimit: '',
      perUserLimit: '1',
      validFrom: c.validFrom || '',
      validUntil: c.validUntil || '',
      appliesTo: 'All',
      status: 'Active'
    });
    setSuggestedCoupons([]);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="font-serif text-3xl font-bold text-charcoal mb-2">Coupons & Offers</h1>
          <p className="text-sm font-semibold uppercase tracking-widest text-charcoal/50">Create and manage discount codes</p>
        </div>
        <button 
          onClick={handleSuggestCoupons}
          disabled={isSuggesting}
          className="flex items-center gap-2 bg-burgundy/10 text-burgundy border border-burgundy/20 hover:bg-burgundy hover:text-white px-4 py-2 font-bold uppercase tracking-widest text-xs transition-colors"
        >
          {isSuggesting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          AI Suggest Coupon
        </button>
      </div>

      {/* Suggested Coupons Auto Display */}
      {suggestedCoupons.length > 0 && (
        <div className="bg-charcoal/5 p-4 border border-charcoal/10 rounded-sm mb-6 flex flex-col gap-3">
          <h3 className="text-xs font-bold uppercase tracking-widest text-charcoal flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-burgundy" /> AI Suggested Strategies
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {suggestedCoupons.map((c, i) => (
              <div key={i} className="bg-white p-4 border border-charcoal/10 flex flex-col justify-between items-start gap-4 shadow-sm relative group">
                 <button onClick={() => setSuggestedCoupons(prev => prev.filter((_, idx) => idx !== i))} className="absolute top-2 right-2 text-charcoal/30 hover:text-charcoal opacity-0 group-hover:opacity-100 transition-opacity">
                   <Trash2 className="w-3.5 h-3.5" />
                 </button>
                 <div>
                   <span className="font-mono font-bold text-sm bg-charcoal text-white px-2 py-0.5 rounded-sm mb-2 inline-block">{c.code}</span>
                   <p className="text-[11px] font-bold text-burgundy uppercase mb-1">{c.type === 'percentage' ? `${c.value}% OFF` : `₹${c.value} OFF`} • Min ₹{c.minOrder}</p>
                   <p className="text-xs text-charcoal/70 leading-relaxed">{c.description}</p>
                 </div>
                 <button onClick={() => applySuggestedCoupon(c)} className="w-full bg-charcoal/5 hover:bg-burgundy hover:text-white text-xs font-bold uppercase tracking-widest py-1.5 transition-colors">
                   Use This Coupon
                 </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        {/* Create Coupon Form (Left 1/3) */}
        <div className="bg-white border border-charcoal/10 rounded-sm shadow-sm p-6 xl:col-span-1 sticky top-6">
          <h2 className="text-sm font-bold uppercase tracking-widest text-charcoal mb-6 border-b border-charcoal/10 pb-3 flex items-center gap-2">
            <Plus className="w-4 h-4 text-burgundy" /> Create New Coupon
          </h2>
          
          <form onSubmit={handleSubmit} className="space-y-4">
             <div>
               <label className="block text-xs font-bold uppercase tracking-widest text-charcoal/70 mb-2">Coupon Code *</label>
               <div className="flex gap-2">
                 <input 
                   type="text" name="code" value={formData.code} onChange={handleChange} required
                   className="flex-1 w-full border border-charcoal/20 px-3 py-2 text-sm focus:outline-none focus:border-burgundy uppercase" 
                   placeholder="e.g. SUMMER20"
                 />
                 <button type="button" onClick={generateCode} className="bg-charcoal/5 border border-charcoal/20 px-3 text-xs font-bold uppercase tracking-widest hover:bg-charcoal/10 transition-colors">
                   Generate
                 </button>
               </div>
             </div>

             <div className="grid grid-cols-2 gap-4">
               <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-charcoal/70 mb-2">Discount Type</label>
                  <select name="type" value={formData.type} onChange={handleChange} className="w-full border border-charcoal/20 px-3 py-2 text-sm focus:outline-none focus:border-burgundy">
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Flat Amount (₹)</option>
                  </select>
               </div>
               <div>
                 <label className="block text-xs font-bold uppercase tracking-widest text-charcoal/70 mb-2">Value *</label>
                 <div className="relative">
                   <span className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal/50">
                     {formData.type === 'percentage' ? <Percent className="w-3.5 h-3.5" /> : <IndianRupee className="w-3.5 h-3.5" />}
                   </span>
                   <input type="number" name="value" value={formData.value} onChange={handleChange} required className="w-full pl-8 pr-3 py-2 text-sm border border-charcoal/20 focus:outline-none focus:border-burgundy" placeholder="20" />
                 </div>
               </div>
             </div>

             {formData.type === 'percentage' && (
               <div>
                 <label className="block text-xs font-bold uppercase tracking-widest text-charcoal/70 mb-2">Max Discount Cap (₹)</label>
                 <input type="number" name="maxDiscount" value={formData.maxDiscount} onChange={handleChange} className="w-full border border-charcoal/20 px-3 py-2 text-sm focus:outline-none focus:border-burgundy" placeholder="e.g. 5000" />
               </div>
             )}

             <div>
               <label className="block text-xs font-bold uppercase tracking-widest text-charcoal/70 mb-2">Min Order Value (₹)</label>
               <input type="number" name="minOrder" value={formData.minOrder} onChange={handleChange} className="w-full border border-charcoal/20 px-3 py-2 text-sm focus:outline-none focus:border-burgundy" placeholder="e.g. 1500" />
             </div>

             <div className="grid grid-cols-2 gap-4">
               <div>
                 <label className="block text-xs font-bold uppercase tracking-widest text-charcoal/70 mb-2">Total Uses</label>
                 <input type="number" name="usageLimit" value={formData.usageLimit} onChange={handleChange} className="w-full border border-charcoal/20 px-3 py-2 text-sm focus:outline-none focus:border-burgundy" placeholder="Leave empty for ∞" />
               </div>
               <div>
                 <label className="block text-xs font-bold uppercase tracking-widest text-charcoal/70 mb-2">Per User Limit</label>
                 <input type="number" name="perUserLimit" value={formData.perUserLimit} onChange={handleChange} className="w-full border border-charcoal/20 px-3 py-2 text-sm focus:outline-none focus:border-burgundy" placeholder="e.g. 1" />
               </div>
             </div>

             <div className="grid grid-cols-2 gap-4">
               <div>
                 <label className="block text-xs font-bold uppercase tracking-widest text-charcoal/70 mb-2">Valid From</label>
                 <input type="date" name="validFrom" value={formData.validFrom} onChange={handleChange} className="w-full border border-charcoal/20 px-2 py-2 text-sm focus:outline-none focus:border-burgundy" />
               </div>
               <div>
                 <label className="block text-xs font-bold uppercase tracking-widest text-charcoal/70 mb-2">Valid Until</label>
                 <input type="date" name="validUntil" value={formData.validUntil} onChange={handleChange} className="w-full border border-charcoal/20 px-2 py-2 text-sm focus:outline-none focus:border-burgundy" />
               </div>
             </div>

             <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-charcoal/70 mb-2">Applies To</label>
                <select name="appliesTo" value={formData.appliesTo} onChange={handleChange} className="w-full border border-charcoal/20 px-3 py-2 text-sm focus:outline-none focus:border-burgundy">
                  <option value="All">All Products</option>
                  <option value="Sarees">Category: Sarees</option>
                  <option value="Jewellery">Category: Jewellery</option>
                </select>
             </div>

             <div className="pt-4 border-t border-charcoal/10 flex justify-between items-center">
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" name="status" className="sr-only peer" checked={formData.status === 'Active'} onChange={(e) => setFormData(prev => ({...prev, status: e.target.checked ? 'Active' : 'Inactive'}))} />
                  <div className="w-9 h-5 bg-charcoal/20 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-green-600"></div>
                  <span className="ml-3 text-xs font-bold uppercase tracking-widest text-charcoal">Active</span>
                </label>
                <button type="submit" className="bg-burgundy text-white px-6 py-2.5 text-xs font-bold uppercase tracking-widest hover:bg-charcoal transition-colors shadow-md shadow-burgundy/20">
                  Save Coupon
                </button>
             </div>
          </form>
        </div>

        {/* Coupons List (Right 2/3) */}
        <div className="bg-white border border-charcoal/10 rounded-sm shadow-sm xl:col-span-2 overflow-hidden">
          <div className="p-4 border-b border-charcoal/10 flex justify-between items-center bg-charcoal/5">
            <h2 className="text-sm font-bold uppercase tracking-widest text-charcoal flex items-center gap-2">
              <Tag className="w-4 h-4 text-burgundy" /> Active & Past Coupons
            </h2>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="bg-white border-b border-charcoal/10 text-[10px] uppercase tracking-widest text-charcoal/60">
                  <th className="px-6 py-4 font-bold">Code / Value</th>
                  <th className="px-4 py-4 font-bold">Rules</th>
                  <th className="px-4 py-4 font-bold text-center">Usage</th>
                  <th className="px-4 py-4 font-bold">Validity</th>
                  <th className="px-6 py-4 font-bold text-center">Status</th>
                  <th className="px-6 py-4 font-bold text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {coupons.map((coupon) => (
                  <tr key={coupon.id} className="border-b border-charcoal/5 hover:bg-charcoal/5 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono font-bold text-sm bg-charcoal text-white px-2 py-0.5 rounded-sm">{coupon.code}</span>
                        <button className="text-charcoal/40 hover:text-burgundy" title="Copy Code"><Copy className="w-3.5 h-3.5" /></button>
                      </div>
                      <span className="text-xs font-bold text-burgundy">
                        {coupon.type === 'percentage' ? `${coupon.value}% OFF` : `₹${coupon.value} FLAT OFF`}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-xs space-y-1 text-charcoal/70">
                      <p>Min Spend: <span className="font-semibold text-charcoal">₹{coupon.minOrder.toLocaleString()}</span></p>
                      {coupon.type === 'percentage' && coupon.maxDiscount && (
                        <p>Max Discount: <span className="font-semibold text-charcoal">₹{coupon.maxDiscount.toLocaleString()}</span></p>
                      )}
                      <p>Applies to: <span className="font-semibold text-charcoal">{coupon.appliesTo}</span></p>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <p className="text-sm font-bold text-charcoal">{coupon.used} / {coupon.usageLimit || '∞'}</p>
                      {coupon.usageLimit && coupon.used >= coupon.usageLimit && (
                        <span className="text-[10px] uppercase tracking-widest font-bold text-red-600 bg-red-50 px-1">Limit Reached</span>
                      )}
                    </td>
                    <td className="px-4 py-4 text-xs font-mono text-charcoal/70">
                      <p>{coupon.validFrom || 'Ongoing'} -</p>
                      <p>{coupon.validUntil || 'No Expiry'}</p>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-sm text-[10px] font-bold uppercase tracking-widest border ${
                        coupon.status === 'Active' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-charcoal/5 text-charcoal/50 border-charcoal/10'
                      }`}>
                        {coupon.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-3">
                        <button className="text-charcoal/40 hover:text-burgundy transition-colors"><Edit className="w-4 h-4" /></button>
                        <button className="text-charcoal/40 hover:text-red-600 transition-colors"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {coupons.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-charcoal/50">
                      No coupons created yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
