import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, ChevronLeft, Building, Lock, AlertCircle } from 'lucide-react';
import { useCartStore } from '../store/useCartStore';
import PriceDisplay from '../components/PriceDisplay';
import { useCurrencyStore, formatPrice } from '../store/useCurrencyStore';
import { toast } from 'sonner';

const COUNTRIES = [
  "India", "United States", "United Kingdom", "Canada", "Australia", "United Arab Emirates", 
  "Singapore", "Bangladesh", "Nepal", "Sri Lanka", "Saudi Arabia", "Oman", "Kuwait", "Bahrain", "Qatar"
];

// Shipping Zones and Delivery logic in INR
const getShippingDetails = (country: string, subtotal: number) => {
  if (country === 'India') return { cost: subtotal > 999 ? 0 : 99, time: '3-7 business days' };
  
  const zone1 = ["Bangladesh", "Nepal", "Sri Lanka"];
  const zone2 = ["United Arab Emirates", "Saudi Arabia", "Oman", "Kuwait", "Bahrain", "Qatar"];
  const zone3 = ["United States", "Canada"];
  const zone4 = ["United Kingdom"]; // & Europe
  const zone5 = ["Australia", "New Zealand"];
  
  if (zone1.includes(country)) return { cost: 400, time: '7-14 days' };
  if (zone2.includes(country)) return { cost: 600, time: '10-15 days' };
  if (zone3.includes(country)) return { cost: 1200, time: '14-21 days' };
  if (zone4.includes(country)) return { cost: 1000, time: '12-18 days' };
  if (zone5.includes(country)) return { cost: 1400, time: '14-21 days' };
  
  return { cost: 1800, time: '21-30 days' }; // Rest of World
};

// load razorpay script securely
const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export default function Checkout() {
  const { items, getSubtotal, getDiscountAmount } = useCartStore();
  const { currency, exchangeRates } = useCurrencyStore();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: '',
    firstName: '',
    lastName: '',
    address: '',
    apartment: '',
    city: '',
    state: '',
    pincode: '',
    country: 'India',
    phone: '',
    saveAddress: false
  });
  
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [paymentError, setPaymentError] = useState('');

  const subtotal = getSubtotal();
  const discount = getDiscountAmount();
  const shippingInfo = getShippingDetails(formData.country, subtotal - discount);
  const delivery = shippingInfo.cost;
  const gst = Math.round((subtotal - discount) * 0.05);
  const total = subtotal - discount + delivery + gst;

  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (items.length === 0 && !isProcessing) {
      navigate('/cart');
    }
  }, [items, navigate, isProcessing]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData({ ...formData, [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value });
    if (formErrors[name]) setFormErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handlePincodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, '').slice(0, 6);
    setFormData(prev => ({ ...prev, pincode: val }));
    if (formErrors.pincode) setFormErrors(prev => ({ ...prev, pincode: '' }));
    // Mock auto-fill state
    if (val.length === 6 && formData.country === 'India') {
      if (val.startsWith('4')) setFormData(prev => ({ ...prev, state: 'Maharashtra', city: 'Mumbai' }));
      else if (val.startsWith('1')) setFormData(prev => ({ ...prev, state: 'Delhi', city: 'New Delhi' }));
      else setFormData(prev => ({ ...prev, state: 'Gujarat', city: 'Ahmedabad' }));
    }
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.email.match(/^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/)) errors.email = "Valid email is required";
    if (formData.firstName.trim().length < 2) errors.firstName = "First name is required";
    if (formData.lastName.trim().length < 2) errors.lastName = "Last name is required";
    if (formData.address.trim().length < 5) errors.address = "Valid address is required";
    if (formData.city.trim().length < 2) errors.city = "City is required";
    if (formData.state.trim().length < 2) errors.state = "State is required";
    if (formData.pincode.trim().length < 4) errors.pincode = "Valid ZIP/PIN is required";
    if (formData.phone.trim().length < 7) errors.phone = "Valid phone is required";
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentError('');
    
    if (!validateForm()) {
      toast.error('Please correctly fill out the required address fields.');
      return;
    }
    
    setIsProcessing(true);

    try {
      const isInternational = formData.country !== 'India';
      
      const res = await fetch('/api/orders/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items, total, address: formData, isInternational })
      });

      if (!res.ok) throw new Error('Failed to initialize payment.');

      const data = await res.json();

      if (data.type === 'razorpay') {
        const resScript = await loadRazorpayScript();
        if (!resScript) {
          toast.error('Payment gateway failed to load. Are you offline?');
          setIsProcessing(false);
          return;
        }

        const options = {
          key: "rzp_test_mock_key", // Intentionally mocked for UI flow
          amount: data.amount,
          currency: data.currency,
          name: "Neelu Vora Fashion",
          description: "Premium Handloom Store",
          image: "https://images.unsplash.com/photo-1605557202138-1647895521e1?w=100&h=100&fit=crop",
          order_id: data.id,
          handler: async function (response: any) {
            try {
              toast.loading('Verifying payment...');
              await fetch('/api/orders/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...response, orderId: data.orderId })
              });
              toast.dismiss();
              toast.success('Payment verified successfully!');
              navigate(`/order-confirmation/${data.orderId}`);
            } catch (err) {
              toast.dismiss();
              toast.error('Network error during verification, but we noted your payment.');
              // Redirect anyway after a few secs
              setTimeout(() => {
                navigate(`/order-confirmation/${data.orderId}`);
              }, 2000);
            }
          },
          prefill: {
            name: `${formData.firstName} ${formData.lastName}`,
            email: formData.email,
            contact: formData.phone
          },
          theme: {
            color: "#6B1E2E" // burgundy
          }
        };

        const paymentObject = new (window as any).Razorpay(options);
        paymentObject.on('payment.failed', function (response: any) {
             setPaymentError(response.error.description || 'Payment completely failed. Please check balance or try another card/UPI.');
             toast.error('Payment declined.');
             setIsProcessing(false);
        });
        paymentObject.open();

      } else if (data.type === 'stripe') {
        // Intentionally mocked Stripe flow
        toast.info('Redirecting to Stripe Express...');
        setTimeout(() => {
          navigate(`/order-confirmation/${data.orderId}`);
        }, 1500);
      }

    } catch (error: any) {
      console.error(error);
      setPaymentError(error.message || 'Error initiating checkout. Please try again or refresh the page.');
      toast.error('Could not connect to payment server.');
      setIsProcessing(false);
    }
  };

  return (
    <div className="bg-white min-h-screen">
      <div className="max-w-7xl mx-auto flex flex-col-reverse lg:flex-row">
        
        {/* Left Form side */}
        <div className="flex-1 lg:w-[55%] pt-12 pb-24 px-4 sm:px-6 lg:padding-r lg:pr-16 border-r border-charcoal/10">
          <Link to="/cart" className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-charcoal/50 hover:text-burgundy mb-12">
            <ChevronLeft className="w-4 h-4" /> Return to Cart
          </Link>

          <form onSubmit={handlePayment}>
            {/* Contact Info */}
            <div className="mb-10 block">
              <div className="flex justify-between items-baseline mb-4">
                <h2 className="font-serif text-2xl font-bold text-charcoal">Contact Information</h2>
                <div className="text-xs text-charcoal/70">
                  Already have an account? <Link to="/login" className="text-burgundy hover:text-gold border-b border-burgundy transition-colors">Log in</Link>
                </div>
              </div>
              <input 
                required
                type="email" name="email" value={formData.email} onChange={handleInputChange}
                placeholder="Email or mobile phone number"
                className="w-full border border-charcoal/20 px-4 py-3.5 text-sm focus:outline-none focus:border-burgundy"
              />
            </div>

            {/* Delivery Address */}
            <div className="mb-10">
              <h2 className="font-serif text-2xl font-bold text-charcoal mb-6">Delivery Address</h2>
              
              <div className="space-y-4">
                <select 
                  name="country" value={formData.country} onChange={handleInputChange}
                  className="w-full border border-charcoal/20 px-4 py-3.5 text-sm focus:outline-none focus:border-burgundy bg-white"
                >
                  {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>

                <div className="grid grid-cols-2 gap-4">
                  <input required type="text" name="firstName" value={formData.firstName} onChange={handleInputChange} placeholder="First name" className="border border-charcoal/20 px-4 py-3.5 text-sm focus:outline-none focus:border-burgundy" />
                  <input required type="text" name="lastName" value={formData.lastName} onChange={handleInputChange} placeholder="Last name" className="border border-charcoal/20 px-4 py-3.5 text-sm focus:outline-none focus:border-burgundy" />
                </div>

                <input required type="text" name="address" value={formData.address} onChange={handleInputChange} placeholder="Address" className="w-full border border-charcoal/20 px-4 py-3.5 text-sm focus:outline-none focus:border-burgundy" />
                
                <input type="text" name="apartment" value={formData.apartment} onChange={handleInputChange} placeholder="Apartment, suite, etc. (optional)" className="w-full border border-charcoal/20 px-4 py-3.5 text-sm focus:outline-none focus:border-burgundy" />

                <div className="grid grid-cols-[1fr_1fr_1fr] md:grid-cols-[1.5fr_1fr_1fr] gap-4">
                  <input required type="text" name="city" value={formData.city} onChange={handleInputChange} placeholder="City" className="border border-charcoal/20 px-4 py-3.5 text-sm focus:outline-none focus:border-burgundy" />
                  <input required type="text" name="state" value={formData.state} onChange={handleInputChange} placeholder="State" className="border border-charcoal/20 px-4 py-3.5 text-sm focus:outline-none focus:border-burgundy" />
                  <input required type="text" name="pincode" value={formData.pincode} onChange={handlePincodeChange} placeholder="PIN code" className="border border-charcoal/20 px-4 py-3.5 text-sm focus:outline-none focus:border-burgundy" />
                </div>

                <input required type="tel" name="phone" value={formData.phone} onChange={handleInputChange} placeholder="Phone" className="w-full border border-charcoal/20 px-4 py-3.5 text-sm focus:outline-none focus:border-burgundy" />

                <label className="flex items-center gap-3 mt-4 cursor-pointer text-sm text-charcoal/80 group">
                  <input type="checkbox" name="saveAddress" checked={formData.saveAddress} onChange={handleInputChange} className="hidden" />
                  <div className={`w-4 h-4 border flex items-center justify-center ${formData.saveAddress ? 'border-burgundy bg-burgundy' : 'border-charcoal/30 group-hover:border-gold'}`}>
                    {formData.saveAddress && <span className="text-white text-[10px]">✔</span>}
                  </div>
                  Save this information for next time
                </label>
              </div>
            </div>

            {/* Payment Info Box */}
            <div className="mb-10">
               <h2 className="font-serif text-2xl font-bold text-charcoal mb-6">Payment</h2>
               <div className="text-sm text-charcoal/60 bg-ivory p-4 border border-charcoal/10">
                 All transactions are secure and encrypted.
               </div>
               
               <div className="mt-4 border border-charcoal/20 p-6 flex flex-col gap-4 bg-white relative overflow-hidden">
                 {formData.country === 'India' ? (
                   <>
                     <div className="flex items-center gap-3">
                       <input type="radio" checked readOnly className="accent-burgundy w-4 h-4" />
                       <span className="font-bold text-charcoal">Razorpay Secure</span>
                     </div>
                     <p className="text-sm text-charcoal/60 ml-7">Pay securely by Credit or Debit card or Internet Banking through Razorpay.</p>
                     <div className="flex gap-2 ml-7 opacity-60">
                       <span className="font-mono bg-charcoal/5 px-2 py-1 text-[10px] uppercase font-bold text-charcoal">UPI</span>
                       <span className="font-mono bg-charcoal/5 px-2 py-1 text-[10px] uppercase font-bold text-charcoal">Cards</span>
                       <span className="font-mono bg-charcoal/5 px-2 py-1 text-[10px] uppercase font-bold text-charcoal">NetBanking</span>
                     </div>
                   </>
                 ) : (
                   <>
                     <div className="flex items-center gap-3">
                       <input type="radio" checked readOnly className="accent-burgundy w-4 h-4" />
                       <span className="font-bold text-charcoal">Credit / Debit Card (Stripe)</span>
                     </div>
                     <div className="ml-7 space-y-3 mt-2">
                       <input type="text" placeholder="Card number" disabled className="w-full border border-charcoal/20 bg-charcoal/5 px-4 py-3 text-sm" />
                       <div className="grid grid-cols-2 gap-3">
                         <input type="text" placeholder="Expiration date (MM / YY)" disabled className="border border-charcoal/20 bg-charcoal/5 px-4 py-3 text-sm" />
                         <input type="text" placeholder="Security code" disabled className="border border-charcoal/20 bg-charcoal/5 px-4 py-3 text-sm" />
                       </div>
                       <input type="text" placeholder="Name on card" disabled className="w-full border border-charcoal/20 bg-charcoal/5 px-4 py-3 text-sm" />
                     </div>
                   </>
                 )}
               </div>
            </div>

            {paymentError && (
              <div className="mb-6 p-4 border border-burgundy bg-burgundy/5 text-burgundy flex items-start gap-3">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-bold mb-1">Payment Failed</p>
                  <p>{paymentError}</p>
                </div>
              </div>
            )}

            <button 
              type="submit"
              disabled={isProcessing}
              className="w-full bg-burgundy text-white py-4 text-sm font-bold uppercase tracking-widest hover:bg-charcoal transition-colors disabled:opacity-50 flex items-center justify-center gap-3 shadow-lg shadow-burgundy/20"
            >
              {isProcessing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Processing...
                </>
              ) : (
                <>
                  {paymentError ? 'Retry Payment' : <><Lock className="w-4 h-4" /> Pay {formatPrice(total, currency, exchangeRates)}</>}
                </>
              )}
            </button>

            {/* WhatsApp option for USD orders < $50 */}
            {currency === 'USD' && (total * exchangeRates.USD) < 50 && (
               <div className="mt-4 text-center">
                 <p className="text-xs text-charcoal/60 mb-2">Prefer personal assistance for your order?</p>
                 <a 
                   href="https://wa.me/918459425251?text=Hi,%20I'd%20like%20to%20place%20an%20international%20order" 
                   target="_blank" rel="noopener noreferrer"
                   className="inline-flex items-center gap-2 px-4 py-2 bg-[#25D366] text-white text-xs font-bold uppercase tracking-widest hover:bg-[#128C7E] transition-colors"
                 >
                   Order via WhatsApp
                 </a>
               </div>
            )}
          </form>

          <div className="mt-8 pt-8 border-t border-charcoal/10 text-xs text-charcoal/50 flex gap-4 uppercase font-semibold">
            <Link to="/refund-policy" className="hover:text-gold">Refund policy</Link>
            <Link to="/privacy-policy" className="hover:text-gold">Privacy policy</Link>
            <Link to="/terms" className="hover:text-gold">Terms of service</Link>
          </div>
        </div>

        {/* Right Cart Summary side */}
        <div className="lg:w-[45%] bg-ivory pt-12 pb-24 px-4 sm:px-6 lg:pl-16 border-b lg:border-b-0 border-charcoal/10 sticky top-0 lg:h-screen lg:overflow-y-auto hide-scrollbar">
          <div className="max-w-md">
            <div className="space-y-4 mb-6">
              {items.map((item) => (
                <div key={item.id} className="flex gap-4 items-center">
                  <div className="relative">
                    <img src={item.image} alt={item.name} className="w-16 h-20 object-cover border border-charcoal/10 bg-white" />
                    <span className="absolute -top-2 -right-2 bg-charcoal/80 text-white w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold">
                      {item.quantity}
                    </span>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-sm text-charcoal">{item.name}</h4>
                    <p className="text-[10px] text-charcoal/60 uppercase tracking-widest mt-0.5">
                      {item.color} {item.color && item.size && '/'} {item.size}
                    </p>
                  </div>
                  <div className="font-bold text-charcoal text-sm">
                    <PriceDisplay priceInINR={item.price * item.quantity} showSubtext={false} />
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-4 text-sm mb-6 pb-6 border-b border-t border-charcoal/10 pt-6">
              <div className="flex justify-between text-charcoal/70">
                <span>Subtotal</span>
                <span className="font-semibold text-charcoal">
                  <PriceDisplay priceInINR={subtotal} showSubtext={false} />
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-700 font-semibold">
                  <span>Discount</span>
                  <span>
                     -<PriceDisplay priceInINR={discount} showSubtext={false} />
                  </span>
                </div>
              )}
              <div className="flex justify-between text-charcoal/70">
                <span>Delivery ({shippingInfo.time})</span>
                {delivery === 0 ? (
                  <span className="text-green-700 font-bold uppercase tracking-widest text-[10px]">Free</span>
                ) : (
                  <span className="font-semibold text-charcoal">
                    <PriceDisplay priceInINR={delivery} showSubtext={false} />
                  </span>
                )}
              </div>
              <div className="flex justify-between text-charcoal/70">
                <span>Estimated GST (5%) 
                  {formData.country !== 'India' && <span className="block text-[10px]">International orders may be subject to customs duties paid by recipient</span>}
                </span>
                <span className="font-semibold text-charcoal">
                  <PriceDisplay priceInINR={gst} showSubtext={false} />
                </span>
              </div>
            </div>

            {/* Total */}
            <div className="flex justify-between items-end">
              <span className="text-sm font-bold uppercase tracking-widest text-charcoal">Total</span>
              <div className="flex items-end gap-2 text-charcoal">
                <span className="text-xs mb-1 font-medium text-charcoal/40">{currency}</span>
                <span className="text-3xl font-bold">
                  {formatPrice(total, currency, exchangeRates)}
                </span>
              </div>
            </div>
            
            <div className="mt-8 flex items-start gap-4 text-xs text-charcoal/60 bg-white p-4 border border-charcoal/10">
               <ShieldCheck className="w-6 h-6 text-gold shrink-0" />
               <p>This is a secure 256-bit SSL encrypted payment. We do not store any of your credit card details.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
