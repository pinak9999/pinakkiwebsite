import React, { useState } from 'react';
import { Package, UploadCloud, CheckCircle2, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ReturnPortal() {
  const [step, setStep] = useState(1);
  const [orderNumber, setOrderNumber] = useState('');
  const [email, setEmail] = useState('');
  const [orderData, setOrderData] = useState<any>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Return selections
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [resolution, setResolution] = useState('refund'); // refund | credit | exchange
  const [returnId, setReturnId] = useState('');

  const handleVerifyOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      // Allow testing without an actual mock backend if simple
      const res = await fetch('/api/returns/verify-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderNumber: orderNumber.trim(), email: email.trim() })
      });
      if (!res.ok) throw new Error('Order not found or return window has expired.');
      const data = await res.json();
      setOrderData(data.order);
      setStep(2);
    } catch (err: any) {
      setError(err.message || "Failed to verify order.");
    } finally {
      setLoading(false);
    }
  };

  const handleItemToggle = (itemId: string) => {
    const newSet = new Set(selectedItems);
    if (newSet.has(itemId)) newSet.delete(itemId);
    else newSet.add(itemId);
    setSelectedItems(newSet);
  };

  const handleReasonChange = (itemId: string, reason: string) => {
    setReasons(prev => ({ ...prev, [itemId]: reason }));
  };

  const handleSubmitReturn = async () => {
    if (selectedItems.size === 0) {
      alert("Please select at least one item to return.");
      return;
    }
    const hasMissingReasons = Array.from(selectedItems).some(id => !reasons[id]);
    if (hasMissingReasons) {
      alert("Please select a reason for all returned items.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/returns/submit', { method: 'POST' });
      const data = await res.json();
      setReturnId(data.returnId);
      setStep(4);
    } catch (err) {
      alert("Failed to create return request.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-ivory min-h-screen py-16 px-4">
      <div className="max-w-3xl mx-auto bg-white border border-charcoal/10 shadow-xl overflow-hidden">
        {/* Header */}
        <div className="bg-charcoal px-8 py-10 text-center relative overflow-hidden">
          <div className="absolute inset-0 z-0 opacity-10 flex items-center justify-center">
             <Package className="w-64 h-64" />
          </div>
          <div className="relative z-10 text-white">
            <h1 className="font-serif text-3xl font-bold mb-2 text-gold">Returns & Exchanges</h1>
            <p className="text-xs uppercase tracking-widest font-semibold opacity-80">Seamless returns within 7 days of delivery</p>
          </div>
        </div>

        {/* Form Content */}
        <div className="p-8 md:p-12">
          {/* Step 1: Find Order */}
          {step === 1 && (
            <form onSubmit={handleVerifyOrder} className="max-w-md mx-auto space-y-6">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-sm text-sm flex gap-3 font-medium">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <p>{error} <br/>Contact us on <a href="https://wa.me/918459425251" className="underline font-bold">WhatsApp</a> for help.</p>
                </div>
              )}
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-charcoal mb-2">Order Number</label>
                <input 
                  type="text" 
                  required
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  placeholder="e.g. TEST-001" 
                  className="w-full bg-white border border-charcoal/20 px-4 py-3 text-sm focus:outline-none focus:border-burgundy"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-charcoal mb-2">Email or Phone Number</label>
                <input 
                  type="text" 
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your Email or Phone" 
                  className="w-full bg-white border border-charcoal/20 px-4 py-3 text-sm focus:outline-none focus:border-burgundy"
                />
              </div>
              <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-burgundy text-white py-4 text-sm font-bold uppercase tracking-widest hover:bg-charcoal transition-colors shadow-lg shadow-burgundy/20"
              >
                {loading ? 'Finding Order...' : 'Find Order'}
              </button>
            </form>
          )}

          {/* Step 2: Select Items & Reasons */}
          {step === 2 && orderData && (
            <div className="space-y-8">
              <div>
                <h2 className="font-serif text-2xl font-bold text-charcoal mb-1">Select Items to Return</h2>
                <p className="text-xs uppercase tracking-widest text-charcoal/50 font-bold mb-6 border-b border-charcoal/10 pb-4">Order #{orderData.id}</p>
                
                <div className="space-y-6">
                  {orderData.items.map((item: any) => (
                    <div key={item.id} className="border border-charcoal/10 p-4 shadow-sm flex flex-col md:flex-row gap-6">
                      <div className="flex items-start gap-4 flex-1">
                        <input 
                          type="checkbox" 
                          className="mt-1 w-4 h-4 accent-burgundy"
                          checked={selectedItems.has(item.id)}
                          onChange={() => handleItemToggle(item.id)}
                        />
                        <img src={item.image} alt={item.name} className="w-16 h-24 object-cover" />
                        <div>
                          <h4 className="font-bold text-sm text-charcoal mb-1">{item.name}</h4>
                          <p className="text-xs text-burgundy font-semibold">₹{item.price.toLocaleString()}</p>
                        </div>
                      </div>
                      
                      {selectedItems.has(item.id) && (
                        <div className="flex-1 space-y-4 md:border-l md:border-charcoal/10 md:pl-6">
                          <div>
                            <label className="block text-xs font-bold uppercase tracking-widest text-charcoal mb-2">Reason</label>
                            <select 
                              className="w-full bg-white border border-charcoal/20 px-3 py-2 text-sm focus:outline-none focus:border-burgundy"
                              value={reasons[item.id] || ''}
                              onChange={(e) => handleReasonChange(item.id, e.target.value)}
                            >
                              <option value="">Select a reason</option>
                              <option value="Size issue">Size issue</option>
                              <option value="Fabric not as expected">Fabric not as expected</option>
                              <option value="Wrong item received">Wrong item received</option>
                              <option value="Damaged product">Damaged product</option>
                              <option value="Changed my mind">Changed my mind</option>
                            </select>
                          </div>
                          {(reasons[item.id] === 'Wrong item received' || reasons[item.id] === 'Damaged product') && (
                            <div>
                               <label className="block text-xs font-bold uppercase tracking-widest text-charcoal mb-2">Upload Photo (Required)</label>
                               <div className="border border-dashed border-charcoal/30 bg-charcoal/5 p-4 text-center cursor-pointer hover:border-burgundy">
                                 <UploadCloud className="w-6 h-6 text-charcoal/40 mx-auto mb-2" />
                                 <span className="text-xs text-charcoal/60 font-semibold">Click to upload image</span>
                               </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-between items-center pt-6 border-t border-charcoal/10">
                <button onClick={() => setStep(1)} className="text-xs font-bold uppercase tracking-widest text-charcoal/50 hover:text-charcoal border-b border-transparent hover:border-charcoal pb-0.5">
                  Back
                </button>
                <button 
                  onClick={() => { if(selectedItems.size > 0) setStep(3); else alert("Select an item"); }}
                  className="bg-charcoal text-white px-8 py-3 text-xs font-bold uppercase tracking-widest hover:bg-gold hover:text-charcoal transition-colors"
                >
                  Continue
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Choose Resolution */}
          {step === 3 && (
            <div className="max-w-lg mx-auto space-y-8">
              <div className="text-center mb-8 border-b border-charcoal/10 pb-8">
                <h2 className="font-serif text-2xl font-bold text-charcoal mb-2">How would you like to resolve this?</h2>
                <p className="text-xs font-semibold uppercase tracking-widest text-charcoal/50">Choose your preferred refund method.</p>
              </div>

              <div className="space-y-4">
                <label className={`block border p-4 cursor-pointer transition-colors ${resolution === 'credit' ? 'border-burgundy bg-burgundy/5' : 'border-charcoal/20 hover:border-charcoal/50'}`}>
                  <div className="flex items-center gap-3">
                    <input type="radio" checked={resolution === 'credit'} onChange={() => setResolution('credit')} className="accent-burgundy" />
                    <div>
                      <h4 className="font-bold text-sm text-charcoal">Store Credit (Bonus 10% Extra)</h4>
                      <p className="text-xs text-charcoal/60 mt-1 font-medium">Instant credit once returned. Includes 10% extra value.</p>
                    </div>
                  </div>
                </label>

                <label className={`block border p-4 cursor-pointer transition-colors ${resolution === 'refund' ? 'border-burgundy bg-burgundy/5' : 'border-charcoal/20 hover:border-charcoal/50'}`}>
                  <div className="flex items-center gap-3">
                    <input type="radio" checked={resolution === 'refund'} onChange={() => setResolution('refund')} className="accent-burgundy" />
                    <div>
                      <h4 className="font-bold text-sm text-charcoal">Original Payment Method</h4>
                      <p className="text-xs text-charcoal/60 mt-1 font-medium">Refund processed in 3-5 business days after inspection.</p>
                    </div>
                  </div>
                </label>

                <label className={`block border p-4 cursor-pointer transition-colors ${resolution === 'exchange' ? 'border-burgundy bg-burgundy/5' : 'border-charcoal/20 hover:border-charcoal/50'}`}>
                  <div className="flex items-center gap-3">
                    <input type="radio" checked={resolution === 'exchange'} onChange={() => setResolution('exchange')} className="accent-burgundy" />
                    <div>
                      <h4 className="font-bold text-sm text-charcoal">Exchange</h4>
                      <p className="text-xs text-charcoal/60 mt-1 font-medium">Swap for a different size, color, or item entirely.</p>
                    </div>
                  </div>
                </label>
              </div>

              <div className="flex justify-between items-center pt-6 border-t border-charcoal/10">
                <button onClick={() => setStep(2)} className="text-xs font-bold uppercase tracking-widest text-charcoal/50 hover:text-charcoal border-b border-transparent hover:border-charcoal pb-0.5">
                  Back
                </button>
                <button 
                  onClick={handleSubmitReturn}
                  disabled={loading}
                  className="bg-burgundy text-white px-8 py-3 text-xs font-bold uppercase tracking-widest hover:bg-charcoal transition-colors"
                >
                  {loading ? 'Submitting...' : 'Submit Request'}
                </button>
              </div>
            </div>
          )}

          {/* Step 4: Confirmation */}
          {step === 4 && (
            <div className="text-center py-8 space-y-6">
              <CheckCircle2 className="w-20 h-20 text-green-600 mx-auto" />
              <div>
                <h2 className="font-serif text-3xl font-bold text-charcoal mb-2">Request Submitted</h2>
                <p className="text-sm font-semibold uppercase tracking-widest text-charcoal/50">Your return ID is:</p>
                <p className="text-2xl font-mono font-bold text-burgundy mt-2">{returnId}</p>
              </div>
              <div className="bg-charcoal/5 p-6 border border-charcoal/10 max-w-md mx-auto text-left">
                <h4 className="text-xs font-bold uppercase tracking-widest text-charcoal mb-3">Next Steps:</h4>
                <ol className="list-decimal pl-4 text-sm text-charcoal/80 space-y-2 font-medium">
                  <li>Pack the items securely in their original packaging.</li>
                  <li>Our pickup partner will contact you within 24-48 hours.</li>
                  <li>Once inspected, your {resolution === 'credit' ? 'store credit' : resolution === 'exchange' ? 'exchange' : 'refund'} will be processed.</li>
                </ol>
              </div>
              <p className="text-xs text-charcoal/50 font-semibold mb-8">We've sent a confirmation to your WhatsApp and Email.</p>
              <Link to="/" className="inline-block bg-charcoal text-white px-8 py-3 text-xs font-bold uppercase tracking-widest hover:bg-gold hover:text-charcoal transition-colors">
                Back to Shopping
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
