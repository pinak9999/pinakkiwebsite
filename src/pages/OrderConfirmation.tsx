import React, { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { CheckCircle2, ChevronRight, Package, MapPin, Truck } from 'lucide-react';
import { useCartStore } from '../store/useCartStore';

export default function OrderConfirmation() {
  const { orderId } = useParams<{ orderId: string }>();
  const { clearCart } = useCartStore();

  useEffect(() => {
    // Clear the cart when landing on confirmation page
    clearCart();
  }, [clearCart]);

  return (
    <div className="bg-ivory min-h-[80vh] flex flex-col items-center justify-center p-4 py-20">
      <div className="max-w-2xl w-full text-center">
        
        {/* Animated Checkmark */}
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
          className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.4 }}
          >
            <CheckCircle2 className="w-12 h-12 text-green-700" strokeWidth={3} />
          </motion.div>
        </motion.div>

        <h1 className="font-serif text-3xl md:text-5xl font-bold text-burgundy mb-4">
          Thank you!
        </h1>
        <p className="text-charcoal/70 text-lg mb-2">
          Your order is confirmed and is being prepared.
        </p>
        <p className="text-sm font-bold uppercase tracking-widest text-charcoal/50 mb-12">
          Order Number: {orderId || `NVF-${new Date().getFullYear()}-44021`}
        </p>

        {/* Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left mb-12">
          <div className="bg-white p-6 border border-charcoal/10 shadow-sm relative overflow-hidden">
             <div className="absolute top-0 right-0 w-24 h-24 bg-gold/5 rounded-full -translate-y-12 translate-x-12" />
             <div className="flex items-center gap-3 text-burgundy mb-4">
               <Package className="w-5 h-5" />
               <h3 className="font-bold text-sm uppercase tracking-widest">Order Summary</h3>
             </div>
             <p className="text-sm text-charcoal/70 leading-relaxed mb-4">
               You will receive a confirmation email shortly with your full order details and receipt.
             </p>
             <button className="text-xs font-bold text-burgundy uppercase tracking-widest hover:text-gold flex items-center gap-1 group">
               View Receipt <ChevronRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
             </button>
          </div>

          <div className="bg-white p-6 border border-charcoal/10 shadow-sm relative overflow-hidden">
             <div className="absolute top-0 right-0 w-24 h-24 bg-gold/5 rounded-full -translate-y-12 translate-x-12" />
             <div className="flex items-center gap-3 text-burgundy mb-4">
               <Truck className="w-5 h-5" />
               <h3 className="font-bold text-sm uppercase tracking-widest">Delivery</h3>
             </div>
             <p className="text-sm text-charcoal/70 leading-relaxed mb-4">
               Estimated delivery by <strong>{new Date(Date.now() + 5*24*60*60*1000).toLocaleDateString()}</strong>. We will send you tracking notifications via SMS and Email.
             </p>
             <button className="text-xs font-bold text-burgundy uppercase tracking-widest hover:text-gold flex items-center gap-1 group">
               Track Order <ChevronRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
             </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link 
            to="/" 
            className="bg-burgundy text-white px-8 py-4 text-xs font-bold uppercase tracking-widest hover:bg-charcoal transition-colors shadow-lg shadow-burgundy/20"
          >
            Continue Shopping
          </Link>
          <a 
            href="#" 
            className="bg-transparent border-2 border-burgundy text-burgundy px-8 py-4 text-xs font-bold uppercase tracking-widest hover:bg-burgundy hover:text-white transition-colors"
          >
            Contact Support
          </a>
        </div>

      </div>
    </div>
  );
}
