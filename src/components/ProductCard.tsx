import React from 'react';
import { Heart, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import PriceDisplay from './PriceDisplay';
import { getOptimizedImageUrl } from '../lib/image-utils';

export interface Product {
  id: string;
  name: string;
  fabric: string;
  price: number;
  comparePrice?: number;
  image: string;
  isNew?: boolean;
  isSale?: boolean;
  rating: number;
  slug: string;
}

export function ProductCard({ product }: { product: Product }) {
  return (
    <div className="flex-none w-64 md:w-auto md:flex-1 group relative cursor-pointer snap-start bg-white p-2 border border-transparent hover:border-charcoal/5 hover:shadow-xl transition-all duration-300">
      {/* Badges */}
      <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
        {product.isNew && <span className="bg-ivory text-charcoal text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 shadow-sm border border-charcoal/10">New</span>}
        {product.isSale && <span className="bg-burgundy text-white text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 shadow-sm">Sale</span>}
      </div>
      
      {/* Wishlist */}
      <button className="absolute top-4 right-4 z-10 w-8 h-8 bg-white/90 backdrop-blur rounded-full flex items-center justify-center text-charcoal hover:text-red-500 hover:bg-white transition-colors opacity-0 group-hover:opacity-100 duration-300 shadow-sm">
        <Heart className="w-4 h-4" />
      </button>

      {/* Image Container */}
      <Link to={`/products/${product.slug}`} className="block">
        <div className="aspect-[3/4] bg-charcoal/5 overflow-hidden mb-5 relative animate-pulse">
          <img 
            src={getOptimizedImageUrl(product.image, 400)} 
            alt={product.name} 
            loading="lazy"
            decoding="async"
            width="400"
            height="500"
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            onLoad={(e) => {
              (e.target as HTMLImageElement).parentElement?.classList.remove('animate-pulse');
            }}
          />
          {/* Quick Add Overlay */}
          <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
            <button className="w-full bg-ivory/95 backdrop-blur-sm text-charcoal py-3 text-xs uppercase tracking-widest font-bold shadow-lg hover:bg-burgundy hover:text-white transition-colors border border-charcoal/10 hover:border-burgundy">
              Add To Cart
            </button>
          </div>
        </div>
      </Link>

      {/* Product Info */}
      <div className="space-y-1.5 px-2 pb-2">
        <div className="flex items-center justify-between">
          <p className="text-[10px] text-charcoal/50 uppercase tracking-widest font-bold">{product.fabric}</p>
          <div className="flex items-center gap-0.5">
            <Star className="w-3 h-3 fill-gold text-gold" />
            <span className="text-[10px] font-medium text-charcoal/70">{product.rating}</span>
          </div>
        </div>
        <Link to={`/products/${product.slug}`}>
          <h4 className="font-serif text-base font-bold text-charcoal group-hover:text-gold transition-colors truncate">
            {product.name}
          </h4>
        </Link>
        <div className="flex items-start gap-2 pt-1 pb-1">
          <PriceDisplay priceInINR={product.price} className="text-sm font-semibold text-burgundy" showSubtext={false} />
          {product.comparePrice && (
            <PriceDisplay priceInINR={product.comparePrice} className="text-xs text-charcoal/40 line-through mt-0.5" showSubtext={false} />
          )}
        </div>
      </div>
    </div>
  );
}
