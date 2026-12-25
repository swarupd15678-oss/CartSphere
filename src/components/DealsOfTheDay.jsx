import React, { useState, useEffect } from 'react';
import { Clock, Flame } from 'lucide-react';
import ProductCard from './ProductCard';

export default function DealsOfTheDay({
  products,
  wishlistIds,
  onToggleWishlist,
  onAddToCart,
  onQuickView,
}) {
  // Start countdown at 06:42:18 for an authentic ticking deal timer
  const [secondsLeft, setSecondsLeft] = useState(6 * 3600 + 42 * 60 + 18);

  useEffect(() => {
    const id = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 6 * 3600));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const hours = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const minutes = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const seconds = String(secondsLeft % 60).padStart(2, '0');

  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-6 mt-6">
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-[#FB641B] flex items-center justify-center shrink-0">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#172337]">
                Deals of the Day
              </h2>
              <p className="text-xs text-slate-500">Limited-stock drops refreshed daily</p>
            </div>
          </div>

          <div
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#172337] text-white text-xs sm:text-sm font-bold shadow-sm"
            aria-label="Deal countdown timer"
          >
            <Clock className="w-4 h-4 text-[#FFC200]" />
            <span className="text-slate-300 font-medium hidden sm:inline">Ends in</span>
            <span className="font-mono tracking-wider text-[#FFC200]">
              {hours}:{minutes}:{seconds}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {products.slice(0, 4).map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isWishlisted={wishlistIds.includes(product.id)}
              onToggleWishlist={onToggleWishlist}
              onAddToCart={onAddToCart}
              onQuickView={onQuickView}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
