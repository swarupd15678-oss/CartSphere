import React from 'react';
import {
  X,
  Star,
  Heart,
  ShoppingCart,
  Plus,
  CheckCircle2,
  Truck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { formatINR } from '../data/products';
import { getRelatedRecommendations } from '../utils/searchFallback';

export default function ProductQuickView({
  product,
  isWishlisted,
  onClose,
  onToggleWishlist,
  onAddToCart,
  onOrderNow,
  onSelectProduct,
}) {
  if (!product) return null;

  const related = getRelatedRecommendations(product, [product.id], 4);
  const potentialCoins = Math.min(100, Math.max(1, Math.round(product.price * 0.02)));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-[2px] p-3 sm:p-6 animate-fade-in"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={product.name}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[92vh] bg-white rounded-2xl shadow-2xl overflow-y-auto thin-scroll relative animate-slide-up"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quick view"
          className="sticky top-3 float-right mr-3 z-20 w-9 h-9 rounded-full bg-white/95 border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center shadow"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="p-5 sm:p-7">
          {/* Top Product Detail Grid */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 clear-both">
            {/* Image */}
            <div className="md:col-span-5">
              <div className="relative rounded-xl overflow-hidden bg-slate-100 aspect-square border border-slate-200/80">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-[#388E3C] text-white text-xs font-bold shadow">
                  {product.discount}% OFF
                </span>
              </div>
              <div className="mt-3 flex gap-2.5">
                <button
                  type="button"
                  onClick={() => onAddToCart(product)}
                  className="flex-1 py-3 rounded-xl bg-[#FFC200] hover:bg-[#E6AE00] text-[#172337] font-display font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition"
                >
                  <ShoppingCart className="w-4 h-4" />
                  Add to Cart
                </button>
                <button
                  type="button"
                  onClick={() => onOrderNow(product)}
                  className="flex-1 py-3 rounded-xl bg-[#FB641B] hover:bg-[#e55610] text-white font-display font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition"
                >
                  <Zap className="w-4 h-4" />
                  Order Now
                </button>
              </div>
            </div>

            {/* Details */}
            <div className="md:col-span-7 flex flex-col">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#2874F0]">
                    {product.brand} &bull; {product.category}
                  </span>
                  <h2 className="mt-1 font-display text-xl sm:text-2xl font-extrabold text-[#172337] leading-snug">
                    {product.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleWishlist(product)}
                  aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                  className={`p-2.5 rounded-full border transition shrink-0 ${
                    isWishlisted
                      ? 'bg-rose-500 border-rose-500 text-white'
                      : 'border-slate-200 text-slate-500 hover:border-rose-300 hover:text-rose-500'
                  }`}
                >
                  <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-current' : ''}`} />
                </button>
              </div>

              {/* Ratings */}
              <div className="mt-3 flex items-center gap-2.5 flex-wrap">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#388E3C] text-white text-xs font-bold">
                  {product.rating}
                  <Star className="w-3 h-3 fill-current" />
                </span>
                <span className="text-xs text-slate-500 font-medium">
                  {product.reviews.toLocaleString('en-IN')} ratings &amp; reviews
                </span>
                {product.badge && (
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-[#2874F0]">
                    {product.badge}
                  </span>
                )}
              </div>

              {/* Pricing */}
              <div className="mt-4 flex items-baseline gap-3">
                <span className="font-display text-3xl font-extrabold text-[#172337]">
                  {formatINR(product.price)}
                </span>
                <span className="text-sm text-slate-400 line-through">
                  {formatINR(product.originalPrice)}
                </span>
                <span className="text-sm font-bold text-[#388E3C]">{product.discount}% off</span>
              </div>

              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-medium">
                  <Truck className="w-3.5 h-3.5" />
                  {product.deliveryText}
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 font-semibold">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  Earn +{potentialCoins} SuperCoins
                </span>
              </div>

              <p className="mt-4 text-sm text-slate-600 leading-relaxed">{product.description}</p>

              {/* Highlights */}
              {product.highlights?.length > 0 && (
                <div className="mt-4 pt-4 border-t border-slate-100">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Key Highlights
                  </h4>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {product.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2 text-xs text-slate-700">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#388E3C] shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* Frequently Bought Together / Related Strip */}
          {related.length > 0 && (
            <div className="mt-7 pt-6 border-t border-slate-200">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="font-display text-base font-extrabold text-[#172337]">
                    Related Items You Can Buy
                  </h3>
                  <p className="text-xs text-slate-500">
                    Frequently bought together with {product.brand} {product.category}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {related.map((item) => (
                  <div
                    key={item.id}
                    className="border border-slate-200 rounded-xl p-2.5 bg-slate-50/70 hover:bg-white hover:shadow-card transition flex flex-col"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectProduct(item)}
                      className="aspect-[4/3] rounded-lg overflow-hidden bg-white mb-2"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover hover:scale-105 transition-transform"
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectProduct(item)}
                      className="text-left text-xs font-semibold text-[#172337] line-clamp-2 hover:text-[#2874F0]"
                    >
                      {item.name}
                    </button>
                    <div className="mt-auto pt-2 flex items-center justify-between gap-1">
                      <span className="font-display text-xs font-extrabold text-[#172337]">
                        {formatINR(item.price)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onAddToCart(item)}
                        className="px-2 py-1 rounded-md bg-[#2874F0] hover:bg-[#1B5BC7] text-white text-[11px] font-bold flex items-center gap-0.5 transition"
                      >
                        <Plus className="w-3 h-3" />
                        Add
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
