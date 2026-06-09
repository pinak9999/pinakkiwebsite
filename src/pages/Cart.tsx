import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ArrowRight, ShieldCheck, Tag } from 'lucide-react';
import { useCartStore } from '../store/useCartStore';

import PriceDisplay from '../components/PriceDisplay';

export default function Cart() {
  const { 
    items, 
    removeItem, 
    updateQuantity, 
    getSubtotal, 
    getDiscountAmount,
    coupon,
    applyCoupon,
    removeCoupon
  } = useCartStore();
  const navigate = useNavigate();

  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');

  const subtotal = getSubtotal();
  const discount = getDiscountAmount();
  // Free delivery above 999, else 99
  const delivery = subtotal > 0 && (subtotal - discount) > 999 ? 0 : 99;
  // GST 5% on clothing
  const gst = Math.round((subtotal - discount) * 0.05);
  const total = subtotal - discount + delivery + gst;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    
    if (couponInput.toUpperCase() === 'SAVE10') {
      applyCoupon({
        code: 'SAVE10',
        discountType: 'PERCENTAGE',
        discountValue: 10,
        minOrderValue: 1000
      });
      setCouponError('');
      setCouponInput('');
    } else {
      setCouponError('Invalid or expired coupon');
    }
  };

  if (items.length === 0) {
    return (
      <div className="bg-ivory min-h-[70vh] flex flex-col items-center justify-center p-4">
        <h2 className="font-serif text-3xl font-bold text-burgundy mb-4">Your Cart is Empty</h2>
        <p className="text-charcoal/60 mb-8 font-medium">Looks like you haven't made your choice yet.</p>
        <Link 
          to="/sarees" 
          className="bg-burgundy text-white px-8 py-4 text-xs font-bold uppercase tracking-widest hover:bg-charcoal transition-colors"
        >
          Explore Collection
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-ivory min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-serif text-3xl md:text-4xl font-bold text-burgundy mb-8">Shopping Cart</h1>
        
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Cart Items (Left) */}
          <div className="flex-[2] space-y-6">
            {/* Header row desktop */}
            <div className="hidden md:grid grid-cols-12 gap-4 border-b border-charcoal/10 pb-4 text-xs font-bold uppercase tracking-widest text-charcoal/50">
              <div className="col-span-6">Product</div>
              <div className="col-span-2 text-center">Price</div>
              <div className="col-span-2 text-center">Quantity</div>
              <div className="col-span-2 text-right">Total</div>
            </div>

            {items.map((item) => (
              <div key={item.id} className="flex flex-col md:grid md:grid-cols-12 gap-4 md:items-center py-6 border-b border-charcoal/10 relative group">
                {/* Mobile absolute remove btn */}
                <button 
                  onClick={() => removeItem(item.id)}
                  className="md:hidden absolute top-6 right-0 text-charcoal/40 hover:text-burgundy"
                >
                  <Trash2 className="w-5 h-5" />
                </button>

                <div className="col-span-6 flex gap-4 md:gap-6">
                  <img src={item.image} alt={item.name} className="w-24 h-32 md:w-28 md:h-36 object-cover border border-charcoal/10" />
                  <div className="flex flex-col justify-center">
                    <Link to={`/products/${item.productId}`} className="font-bold text-charcoal hover:text-burgundy mb-1 pr-8 md:pr-0">
                      {item.name}
                    </Link>
                    <div className="text-[10px] uppercase tracking-widest text-charcoal/60 font-semibold mb-3">
                      {item.color && <span>Color: {item.color}</span>}
                      {item.color && item.size && <span className="mx-2">|</span>}
                      {item.size && <span>Size: {item.size}</span>}
                    </div>
                    <button className="text-[10px] uppercase tracking-widest font-bold border-b border-charcoal/30 pb-0.5 text-charcoal/60 hover:text-burgundy hover:border-burgundy self-start transition-colors">
                      Save for later
                    </button>
                  </div>
                </div>

                <div className="col-span-2 text-center hidden md:block font-medium text-charcoal">
                  <PriceDisplay priceInINR={item.price} showSubtext={false} />
                </div>

                <div className="col-span-2 flex justify-start md:justify-center mt-4 md:mt-0">
                   <div className="flex items-center border border-charcoal/20 bg-white">
                      <button 
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="p-2 text-charcoal/60 hover:text-burgundy"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-10 text-center text-sm font-bold text-charcoal">
                        {item.quantity}
                      </span>
                      <button 
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="p-2 text-charcoal/60 hover:text-burgundy"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                </div>

                <div className="col-span-2 flex justify-between items-center md:block md:text-right mt-4 md:mt-0">
                   <span className="md:hidden text-xs uppercase tracking-widest font-bold text-charcoal/50">Total</span>
                   <span className="font-bold text-charcoal"><PriceDisplay priceInINR={item.price * item.quantity} showSubtext={false} /></span>
                </div>

                {/* Desktop absolute remove btn */}
                <button 
                  onClick={() => removeItem(item.id)}
                  className="hidden md:block absolute right-0 top-1/2 -translate-y-1/2 text-charcoal/40 hover:text-burgundy opacity-0 group-hover:opacity-100 transition-opacity translate-x-12"
                  title="Remove Item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Order Summary (Right) */}
          <div className="flex-1">
            <div className="bg-white p-6 md:p-8 border border-charcoal/10 sticky top-24 shadow-sm">
              <h2 className="font-serif text-xl font-bold text-burgundy mb-6">Order Summary</h2>

              {/* Coupon */}
              <div className="mb-6">
                {!coupon ? (
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="Coupon Code (e.g. SAVE10)" 
                      value={couponInput}
                      onChange={(e) => { setCouponInput(e.target.value); setCouponError(''); }}
                      className="flex-1 border border-charcoal/20 bg-transparent px-4 py-3 text-sm focus:outline-none focus:border-burgundy uppercase"
                    />
                    <button type="submit" className="bg-burgundy text-white px-4 py-3 text-xs font-bold uppercase tracking-widest hover:bg-charcoal transition-colors">
                      Apply
                    </button>
                  </form>
                ) : (
                  <div className="flex items-center justify-between bg-green-50 border border-green-200 p-3">
                     <span className="flex items-center gap-2 text-green-800 text-sm font-semibold">
                       <Tag className="w-4 h-4" /> {coupon.code} applied!
                     </span>
                     <button onClick={removeCoupon} className="text-xs uppercase tracking-widest font-bold text-green-800 hover:text-green-600 border-b border-green-800/30">
                       Remove
                     </button>
                  </div>
                )}
                {couponError && <p className="text-burgundy text-xs mt-2 font-semibold">{couponError}</p>}
                {coupon && <p className="text-green-700 text-xs mt-2 font-bold uppercase tracking-widest">You save <PriceDisplay priceInINR={discount} showSubtext={false} />!</p>}
              </div>

              {/* Breakdown */}
              <div className="space-y-4 text-sm mb-6 pb-6 border-b border-charcoal/10">
                <div className="flex justify-between text-charcoal/70">
                  <span>Subtotal</span>
                  <span className="font-semibold text-charcoal"><PriceDisplay priceInINR={subtotal} showSubtext={false} /></span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-green-700 font-semibold">
                    <span>Discount</span>
                    <span>-<PriceDisplay priceInINR={discount} showSubtext={false} /></span>
                  </div>
                )}
                <div className="flex justify-between text-charcoal/70">
                  <span>Delivery Charges</span>
                  {delivery === 0 ? (
                    <span className="text-green-700 font-bold uppercase tracking-widest text-[10px]">Free</span>
                  ) : (
                    <span className="font-semibold text-charcoal"><PriceDisplay priceInINR={delivery} showSubtext={false} /></span>
                  )}
                </div>
                <div className="flex justify-between text-charcoal/70">
                  <span>Estimated GST (5%)</span>
                  <span className="font-semibold text-charcoal"><PriceDisplay priceInINR={gst} showSubtext={false} /></span>
                </div>
              </div>

              {/* Total */}
              <div className="flex justify-between items-center mb-8">
                <span className="text-sm font-bold uppercase tracking-widest text-charcoal">Total</span>
                <span className="text-2xl font-bold text-charcoal"><PriceDisplay priceInINR={total} showSubtext={false} /></span>
              </div>

              <button 
                onClick={() => navigate('/checkout')}
                className="w-full bg-burgundy text-white py-4 text-sm font-bold uppercase tracking-widest hover:bg-charcoal transition-colors flex items-center justify-center gap-2 shadow-lg shadow-burgundy/20"
              >
                Proceed to Checkout <ArrowRight className="w-4 h-4" />
              </button>

              <div className="flex items-center justify-center gap-2 text-charcoal/50 text-xs font-semibold mt-6">
                <ShieldCheck className="w-4 h-4" /> Secure Checkout
              </div>
            </div>
          </div>
        </div>

        {/* Complete the Look Section */}
        <div className="mt-20 border-t border-charcoal/10 pt-16">
          <div className="flex justify-between items-end mb-10">
            <div>
              <h3 className="font-serif text-3xl font-bold text-burgundy mb-2">Complete The Look</h3>
              <p className="text-[13px] uppercase tracking-widest font-semibold text-charcoal/60">Pieces that perfectly complement your cart.</p>
            </div>
            <Link to="/jewellery" className="hidden md:flex items-center text-xs uppercase tracking-widest font-semibold text-burgundy hover:text-gold transition-colors">
              Shop Accessories <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Mock recommendations based on cart items */}
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="group cursor-pointer">
                <div className="relative aspect-[3/4] bg-charcoal/5 mb-4 overflow-hidden">
                  <img src={`https://picsum.photos/seed/comp${i}/400/500`} alt="Complementary product" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-charcoal/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                </div>
                <h4 className="text-sm font-bold text-charcoal mb-1 line-clamp-1">Pairing Accessory {i + 1}</h4>
                <p className="text-xs font-semibold text-charcoal/60 mb-2 mt-1 uppercase tracking-widest text-[#047857]">Perfect Match</p>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-burgundy"><PriceDisplay priceInINR={(12000 + i * 1500)} showSubtext={false} /></span>
                  <button className="text-[10px] uppercase font-bold tracking-widest text-charcoal hover:text-burgundy border-b border-charcoal/30 pb-0.5 hover:border-burgundy">
                    View
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
