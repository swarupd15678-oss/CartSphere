import React from 'react';
import {
  X,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  Coins,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Gamepad2,
} from 'lucide-react';
import { formatINR } from '../data/products';
import { formatCoins } from '../utils/authStore';
import { getRelatedRecommendations } from '../utils/searchFallback';

export default function CartDrawer({
  isOpen,
  onClose,
  items,
  superCoins,
  useCoins,
  plusStatus,
  onToggleUseCoins,
  onUpdateQty,
  onRemove,
  onAddToCart,
  onCheckout,
  onOpenSuperCoins,
}) {
  if (!isOpen) return null;

  const subtotal = items.reduce((sum, entry) => sum + entry.product.price * entry.qty, 0);
  const totalMrp = items.reduce((sum, entry) => sum + entry.product.originalPrice * entry.qty, 0);
  const catalogSavings = Math.max(0, totalMrp - subtotal);

  // Max SuperCoins usable: 5% of subtotal (capped by whole coins in balance), 1 coin = ₹1 off
  const maxUsableCoins = Math.min(Math.floor(superCoins), Math.floor(subtotal * 0.05));
  const coinDiscount = useCoins ? maxUsableCoins : 0;
  const hasPlusFreeDelivery = Boolean(plusStatus?.freeDelivery);
  const deliveryFee =
    subtotal === 0 || subtotal >= 499 || hasPlusFreeDelivery ? 0 : 49;
  const payableTotal = Math.max(0, subtotal - coinDiscount + deliveryFee);
  const baseEarnedCoins =
    subtotal > 0 ? Math.min(100, Math.max(1, Math.round(payableTotal * 0.02))) : 0;
  const bonusCoins = subtotal > 0 ? plusStatus?.extraSuperCoins || 0 : 0;
  const earnedCoins = baseEarnedCoins + bonusCoins;

  const cartProducts = items.map((i) => i.product);
  const cartIds = items.map((i) => i.product.id);
  const recommendations = getRelatedRecommendations(cartProducts, cartIds, 4);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-[2px] animate-fade-in"
      onClick={onClose}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Cart"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-slide-in-right"
      >
        {/* Header */}
        <div className="px-5 py-4 bg-[#2874F0] text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <ShoppingCart className="w-5 h-5 text-[#FFC200]" />
            <div>
              <h2 className="font-display text-base font-extrabold leading-tight">
                Shopping Cart
              </h2>
              <p className="text-[11px] text-blue-100">
                {items.reduce((s, i) => s + i.qty, 0)} item(s) &bull; {formatCoins(superCoins)} SuperCoins
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="w-8 h-8 rounded-full hover:bg-white/20 flex items-center justify-center transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto thin-scroll p-4 space-y-4 bg-[#F1F3F6]">
          {items.length === 0 ? (
            <div className="py-16 flex flex-col items-center justify-center text-center px-4">
              <div className="w-16 h-16 rounded-full bg-blue-50 text-[#2874F0] flex items-center justify-center mb-3">
                <ShoppingCart className="w-8 h-8" />
              </div>
              <h3 className="font-display text-base font-bold text-[#172337]">
                Your Cart is empty
              </h3>
              <p className="text-xs text-slate-500 mt-1 max-w-xs">
                Add deals to your cart and redeem your {formatCoins(superCoins)} SuperCoins for instant savings.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-4 px-5 py-2.5 rounded-lg bg-[#FFC200] hover:bg-[#E6AE00] text-[#172337] text-xs font-bold transition"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <>
              {/* Cart Items */}
              <div className="space-y-3">
                {items.map(({ product, qty }) => (
                  <div
                    key={product.id}
                    className="bg-white rounded-xl p-3 border border-slate-200/80 shadow-sm flex gap-3"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-20 h-20 rounded-lg object-cover bg-slate-100 shrink-0"
                    />
                    <div className="flex-1 min-w-0 flex flex-col">
                      <h4 className="text-xs font-semibold text-[#172337] line-clamp-2">
                        {product.name}
                      </h4>
                      <div className="mt-1 flex items-baseline gap-2">
                        <span className="font-display text-sm font-extrabold text-[#172337]">
                          {formatINR(product.price * qty)}
                        </span>
                        <span className="text-[11px] text-slate-400 line-through">
                          {formatINR(product.originalPrice * qty)}
                        </span>
                      </div>
                      <div className="mt-auto pt-2 flex items-center justify-between">
                        <div className="inline-flex items-center border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(product.id, qty - 1)}
                            aria-label="Decrease quantity"
                            className="w-7 h-7 flex items-center justify-center text-slate-600 hover:bg-slate-200 transition"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-bold text-[#172337]">{qty}</span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(product.id, qty + 1)}
                            aria-label="Increase quantity"
                            className="w-7 h-7 flex items-center justify-center text-slate-600 hover:bg-slate-200 transition"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemove(product.id)}
                          aria-label={`Remove ${product.name}`}
                          className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* SuperCoins Toggle Card */}
              <div className="bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200 rounded-xl p-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-[#FFC200] text-[#172337] flex items-center justify-center shrink-0">
                      <Coins className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-extrabold text-[#172337]">
                        Use SuperCoins for Extra Discount
                      </p>
                      <p className="text-[11px] text-amber-900/80 mt-0.5 leading-snug">
                        Balance: <strong>{formatCoins(superCoins)} Coins</strong> &bull; Max{' '}
                        <strong>{maxUsableCoins} Coins</strong> ({formatINR(maxUsableCoins)} off, up
                        to 5% of subtotal)
                      </p>
                      {onOpenSuperCoins && (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenSuperCoins();
                          }}
                          className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-[#2874F0] hover:underline"
                        >
                          <Gamepad2 className="w-3.5 h-3.5" />
                          Play mini-games to earn more coins
                        </button>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={useCoins}
                    disabled={maxUsableCoins <= 0}
                    onClick={onToggleUseCoins}
                    className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ${
                      useCoins && maxUsableCoins > 0 ? 'bg-[#2874F0]' : 'bg-slate-300'
                    } ${maxUsableCoins <= 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white shadow transform transition-transform absolute top-0.5 left-0.5 ${
                        useCoins && maxUsableCoins > 0 ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
                {useCoins && coinDiscount > 0 && (
                  <p className="mt-2 text-[11px] font-bold text-[#388E3C] flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    Saving {formatINR(coinDiscount)} with {coinDiscount} SuperCoins!
                  </p>
                )}
              </div>

              {/* Frequently Bought Together Recommendations */}
              {recommendations.length > 0 && (
                <div className="bg-white rounded-xl p-3.5 border border-slate-200/80 shadow-sm">
                  <div className="flex items-center justify-between mb-2.5">
                    <div>
                      <h3 className="font-display text-xs font-extrabold text-[#172337] uppercase tracking-wide">
                        Related Items You Can Buy
                      </h3>
                      <p className="text-[11px] text-slate-500">Frequently bought together</p>
                    </div>
                  </div>

                  <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
                    {recommendations.map((rec) => (
                      <div
                        key={rec.id}
                        className="w-36 shrink-0 border border-slate-200 rounded-xl p-2 bg-slate-50 flex flex-col"
                      >
                        <img
                          src={rec.image}
                          alt={rec.name}
                          className="w-full h-20 rounded-lg object-cover bg-white mb-1.5"
                        />
                        <p className="text-[11px] font-semibold text-[#172337] line-clamp-2 leading-tight">
                          {rec.name}
                        </p>
                        <div className="mt-auto pt-2 flex items-center justify-between">
                          <span className="font-display text-[11px] font-extrabold text-[#172337]">
                            {formatINR(rec.price)}
                          </span>
                          <button
                            type="button"
                            onClick={() => onAddToCart(rec)}
                            className="px-2 py-1 rounded-md bg-[#2874F0] hover:bg-[#1B5BC7] text-white text-[10px] font-bold flex items-center gap-0.5 transition"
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

              {/* Price Details */}
              <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-sm space-y-2 text-xs">
                <h3 className="font-display font-bold uppercase tracking-wide text-slate-500 pb-2 border-b border-slate-100">
                  Price Details
                </h3>
                <div className="flex justify-between text-slate-700">
                  <span>MRP Total</span>
                  <span>{formatINR(totalMrp)}</span>
                </div>
                <div className="flex justify-between text-[#388E3C] font-medium">
                  <span>Product Discount</span>
                  <span>− {formatINR(catalogSavings)}</span>
                </div>
                {coinDiscount > 0 && (
                  <div className="flex justify-between text-[#388E3C] font-semibold">
                    <span>SuperCoins Discount ({coinDiscount} coins)</span>
                    <span>− {formatINR(coinDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-700">
                  <span>
                    Delivery Charges
                    {hasPlusFreeDelivery && (
                      <span className="ml-1 text-[10px] font-bold text-[#2874F0]">
                        ({plusStatus.shortName} Plus)
                      </span>
                    )}
                  </span>
                  <span className={deliveryFee === 0 ? 'text-[#388E3C] font-bold' : ''}>
                    {deliveryFee === 0 ? 'FREE' : formatINR(deliveryFee)}
                  </span>
                </div>
                <div className="pt-2 border-t border-dashed border-slate-200 flex justify-between text-sm font-extrabold text-[#172337]">
                  <span>Payable Total</span>
                  <span>{formatINR(payableTotal)}</span>
                </div>
                <div className="pt-1 flex items-center gap-1.5 text-[11px] font-semibold text-amber-700">
                  <Coins className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span>
                    You will earn +{baseEarnedCoins} SuperCoins
                    {bonusCoins > 0
                      ? ` + ${bonusCoins} ${plusStatus.shortName} Plus bonus!`
                      : ' on this order!'}
                  </span>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Sticky Checkout Footer */}
        {items.length > 0 && (
          <div className="p-4 bg-white border-t border-slate-200 shrink-0 shadow-[0_-4px_12px_rgba(0,0,0,0.05)]">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] text-slate-500 font-medium">Total Payable</p>
                <p className="font-display text-lg font-extrabold text-[#172337]">
                  {formatINR(payableTotal)}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onCheckout({
                    subtotal,
                    coinDiscount,
                    deliveryFee,
                    payableTotal,
                    earnedCoins,
                    bonusCoins,
                  })
                }
                className="flex-1 py-3 px-4 rounded-xl bg-[#FFC200] hover:bg-[#E6AE00] text-[#172337] font-display font-extrabold text-sm flex items-center justify-center gap-2 shadow transition"
              >
                Place Order
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <p className="mt-2 text-[10px] text-slate-400 flex items-center justify-center gap-1">
              <ShieldCheck className="w-3 h-3 text-[#388E3C]" />
              Demo checkout &bull; No real payment charged
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}
