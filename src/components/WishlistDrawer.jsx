import React from 'react';
import { X, Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { formatINR } from '../data/products';

export default function WishlistDrawer({
  isOpen,
  onClose,
  items,
  onRemove,
  onMoveToCart,
  onQuickView,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-[2px] animate-fade-in" onClick={onClose}>
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Wishlist"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-slide-in-right"
      >
        {/* Header */}
        <div className="px-5 py-4 bg-[#2874F0] text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <Heart className="w-5 h-5 fill-[#FFC200] text-[#FFC200]" />
            <div>
              <h2 className="font-display text-base font-extrabold leading-tight">My Wishlist</h2>
              <p className="text-[11px] text-blue-100">
                {items.length} saved item{items.length === 1 ? '' : 's'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close wishlist"
            className="w-8 h-8 rounded-full hover:bg-white/20 flex items-center justify-center transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto thin-scroll p-4 space-y-3 bg-[#F1F3F6]">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6">
              <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-400 flex items-center justify-center mb-3">
                <Heart className="w-8 h-8" />
              </div>
              <h3 className="font-display text-base font-bold text-[#172337]">
                Your Wishlist is empty
              </h3>
              <p className="text-xs text-slate-500 mt-1 max-w-xs">
                Tap the heart icon on any product card to save favorites here for quick access.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-4 px-5 py-2.5 rounded-lg bg-[#2874F0] hover:bg-[#1B5BC7] text-white text-xs font-bold transition"
              >
                Explore Products
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-xl p-3 border border-slate-200/80 shadow-sm flex gap-3"
              >
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onQuickView(item);
                  }}
                  className="w-20 h-20 rounded-lg overflow-hidden bg-slate-100 shrink-0"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </button>
                <div className="flex-1 min-w-0 flex flex-col">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onQuickView(item);
                    }}
                    className="text-left text-xs font-semibold text-[#172337] line-clamp-2 hover:text-[#2874F0]"
                  >
                    {item.name}
                  </button>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="font-display text-sm font-extrabold text-[#172337]">
                      {formatINR(item.price)}
                    </span>
                    <span className="text-[11px] text-slate-400 line-through">
                      {formatINR(item.originalPrice)}
                    </span>
                    <span className="text-[11px] font-bold text-[#388E3C]">
                      {item.discount}% off
                    </span>
                  </div>
                  <div className="mt-auto pt-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onMoveToCart(item)}
                      className="flex-1 py-1.5 px-2.5 rounded-lg bg-[#FFC200] hover:bg-[#E6AE00] text-[#172337] text-[11px] font-bold flex items-center justify-center gap-1 transition"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      Move to Cart
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemove(item.id)}
                      aria-label={`Remove ${item.name} from wishlist`}
                      className="p-1.5 rounded-lg border border-slate-200 text-slate-400 hover:text-red-500 hover:border-red-200 hover:bg-red-50 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </aside>
    </div>
  );
}
