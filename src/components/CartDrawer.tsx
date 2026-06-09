import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Link, useNavigate } from 'react-router-dom';
import { X, Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { useCartStore } from '../store/useCartStore';

import PriceDisplay from './PriceDisplay';

export function CartDrawer() {
  const { items, isCartDrawerOpen, setCartDrawerOpen, removeItem, updateQuantity, getSubtotal } = useCartStore();
  const navigate = useNavigate();

  return (
    <AnimatePresence>
      {isCartDrawerOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={() => setCartDrawerOpen(false)}
            className="fixed inset-0 bg-charcoal/40 backdrop-blur-sm z-50"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.4, ease: 'easeOut' }}
            className="fixed inset-y-0 right-0 w-full max-w-md bg-ivory shadow-2xl z-[60] flex flex-col border-l border-charcoal/10"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-charcoal/10 bg-white">
              <h2 className="font-serif text-2xl font-bold text-burgundy flex items-center gap-2">
                <ShoppingBag className="w-6 h-6" /> Your Cart
              </h2>
              <button 
                onClick={() => setCartDrawerOpen(false)}
                className="p-2 -mr-2 text-charcoal/60 hover:text-burgundy transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center opacity-70">
                  <ShoppingBag className="w-16 h-16 mb-6 text-charcoal/20" />
                  <p className="text-sm font-medium uppercase tracking-widest text-charcoal mb-4">Your cart is empty</p>
                  <button 
                    onClick={() => setCartDrawerOpen(false)}
                    className="border-b border-burgundy text-burgundy font-bold text-xs uppercase tracking-widest pb-1 hover:text-gold hover:border-gold transition-colors"
                  >
                    Continue Shopping
                  </button>
                </div>
              ) : (
                items.map((item) => (
                  <div key={item.id} className="flex gap-4 border-b border-charcoal/10 pb-6 last:border-0">
                    <img 
                      src={item.image} 
                      alt={item.name} 
                      className="w-24 h-32 object-cover border border-charcoal/10"
                    />
                    <div className="flex-1 flex flex-col">
                      <div className="flex justify-between items-start mb-1">
                        <Link 
                           to={`/products/${item.productId}`}
                           onClick={() => setCartDrawerOpen(false)}
                           className="font-bold text-charcoal hover:text-burgundy text-sm line-clamp-2"
                        >
                          {item.name}
                        </Link>
                        <button 
                          onClick={() => removeItem(item.id)}
                          className="text-charcoal/40 hover:text-burgundy p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      
                      <div className="text-[10px] uppercase tracking-widest text-charcoal/60 font-semibold mb-auto">
                        {item.color && <span>{item.color}</span>}
                        {item.color && item.size && <span> | </span>}
                        {item.size && <span>{item.size}</span>}
                      </div>

                      <div className="flex items-end justify-between mt-4">
                        <div className="flex items-center border border-charcoal/20 bg-white">
                          <button 
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="p-1.5 text-charcoal/60 hover:text-burgundy"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center text-xs font-bold text-charcoal">
                            {item.quantity}
                          </span>
                          <button 
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="p-1.5 text-charcoal/60 hover:text-burgundy"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="font-semibold text-charcoal">
                          <PriceDisplay priceInINR={item.price * item.quantity} showSubtext={false} />
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-charcoal/10 p-6 bg-white shadow-[0_-10px_30px_rgba(0,0,0,0.03)]">
                <div className="flex justify-between items-center mb-6">
                  <span className="text-sm font-bold uppercase tracking-widest text-charcoal/70">Subtotal</span>
                  <span className="text-xl font-bold text-charcoal">
                    <PriceDisplay priceInINR={getSubtotal()} showSubtext={false} />
                  </span>
                </div>
                <p className="text-[10px] text-charcoal/50 mb-6 uppercase tracking-widest font-semibold text-center">
                  Shipping & taxes calculated at checkout
                </p>
                <div className="flex flex-col gap-3">
                  <button 
                    onClick={() => {
                      setCartDrawerOpen(false);
                      navigate('/cart');
                    }}
                    className="w-full bg-white border border-burgundy text-burgundy py-4 text-xs font-bold uppercase tracking-widest hover:bg-burgundy hover:text-white transition-colors text-center"
                  >
                    View Cart
                  </button>
                  <button 
                    onClick={() => {
                      setCartDrawerOpen(false);
                      navigate('/checkout');
                    }}
                    className="w-full bg-burgundy text-white py-4 text-xs font-bold uppercase tracking-widest hover:bg-charcoal transition-colors text-center shadow-lg shadow-burgundy/20"
                  >
                    Checkout
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
