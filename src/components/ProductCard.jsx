import React from 'react';
import { Heart, Star, ShoppingCart, Eye } from 'lucide-react';
import { formatINR } from '../data/products';

export default function ProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
  onQuickView,
}) {
  return (
    <article className="group bg-white rounded-xl border border-slate-200/80 shadow-card hover:shadow-card-hover transition-all duration-200 flex flex-col overflow-hidden relative">
      {/* Image & Badges */}
      <div
        onClick={() => onQuickView(product)}
        className="relative aspect-[4/3] bg-slate-100 overflow-hidden cursor-pointer"
      >
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />

        {/* Discount / Promo Badge */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1">
          <span className="inline-block px-2 py-0.5 rounded-md bg-[#388E3C] text-white text-[10px] font-bold shadow-sm">
            {product.discount}% OFF
          </span>
          {product.badge && (
            <span className="inline-block px-2 py-0.5 rounded-md bg-[#172337]/85 text-[#FFC200] text-[10px] font-semibold backdrop-blur-sm">
              {product.badge}
            </span>
          )}
        </div>

        {/* Wishlist Heart */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product);
          }}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center shadow-sm transition ${
            isWishlisted
              ? 'bg-rose-500 text-white'
              : 'bg-white/95 text-slate-500 hover:text-rose-500 hover:bg-white'
          }`}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>

        {/* Quick View Hover Pill */}
        <div className="absolute inset-x-0 bottom-2 flex justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/95 text-[#172337] text-[11px] font-semibold shadow">
            <Eye className="w-3.5 h-3.5 text-[#2874F0]" />
            Quick View
          </span>
        </div>
      </div>

      {/* Info */}
      <div className="p-3.5 flex flex-col flex-1">
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#2874F0]">
          {product.category}
        </span>

        <h3
          onClick={() => onQuickView(product)}
          className="mt-1 text-sm font-semibold text-[#172337] leading-snug line-clamp-2 cursor-pointer hover:text-[#2874F0] transition"
        >
          {product.name}
        </h3>

        {/* Rating */}
        <div className="mt-2 flex items-center gap-2">
          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#388E3C] text-white text-[11px] font-bold">
            {product.rating}
            <Star className="w-2.5 h-2.5 fill-current" />
          </span>
          <span className="text-[11px] text-slate-500">
            ({product.reviews.toLocaleString('en-IN')})
          </span>
        </div>

        {/* Price */}
        <div className="mt-2.5 flex items-baseline gap-2 flex-wrap">
          <span className="font-display text-base font-extrabold text-[#172337]">
            {formatINR(product.price)}
          </span>
          <span className="text-xs text-slate-400 line-through">
            {formatINR(product.originalPrice)}
          </span>
        </div>
        <p className="text-[11px] text-emerald-700 font-medium mt-0.5">{product.deliveryText}</p>

        {/* Actions */}
        <div className="mt-auto pt-3 flex items-center gap-2">
          <button
            type="button"
            onClick={() => onAddToCart(product)}
            className="flex-1 py-2 px-3 rounded-lg bg-[#FFC200] hover:bg-[#E6AE00] text-[#172337] text-xs font-bold flex items-center justify-center gap-1.5 transition shadow-sm"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            Add to Cart
          </button>
          <button
            type="button"
            onClick={() => onQuickView(product)}
            aria-label="Quick view details"
            className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:border-[#2874F0] hover:text-[#2874F0] hover:bg-blue-50 transition"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
