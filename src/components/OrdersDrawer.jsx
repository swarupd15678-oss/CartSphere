import React, { useState } from 'react';
import {
  X,
  Package,
  Coins,
  XCircle,
  CheckCircle2,
  AlertTriangle,
  Calendar,
  ShoppingBag,
} from 'lucide-react';
import { PRODUCTS, formatINR } from '../data/products';

function formatOrderDate(iso) {
  try {
    return new Date(iso).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'Recent order';
  }
}

export default function OrdersDrawer({
  isOpen,
  onClose,
  orders,
  onCancelOrder,
  onQuickView,
}) {
  const [confirmingOrderId, setConfirmingOrderId] = useState(null);

  if (!isOpen) return null;

  const activeCount = orders.filter((o) => o.status !== 'cancelled').length;

  const handleConfirmCancel = (orderId) => {
    onCancelOrder(orderId);
    setConfirmingOrderId(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-[2px] animate-fade-in"
      onClick={onClose}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="My Orders"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-slide-in-right"
      >
        {/* Header */}
        <div className="px-5 py-4 bg-[#2874F0] text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <Package className="w-5 h-5 text-[#FFC200]" />
            <div>
              <h2 className="font-display text-base font-extrabold leading-tight">
                My Orders
              </h2>
              <p className="text-[11px] text-blue-100">
                {activeCount} active &bull; {orders.length} total order{orders.length === 1 ? '' : 's'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close orders"
            className="w-8 h-8 rounded-full hover:bg-white/20 flex items-center justify-center transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Policy Note */}
        <div className="px-4 py-2.5 bg-amber-50 border-b border-amber-200/80 text-[11px] text-amber-900 flex items-start gap-2 shrink-0">
          <Coins className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <span>
            <strong>Cancellation Policy:</strong> If you used SuperCoins on an order,{' '}
            <strong>50% (half)</strong> of the used SuperCoins will be returned to your balance on
            cancellation. Earned coins from cancelled orders are reversed.
          </span>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto thin-scroll p-4 space-y-3.5 bg-[#F1F3F6]">
          {orders.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6">
              <div className="w-16 h-16 rounded-full bg-blue-50 text-[#2874F0] flex items-center justify-center mb-3">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <h3 className="font-display text-base font-bold text-[#172337]">
                No orders placed yet
              </h3>
              <p className="text-xs text-slate-500 mt-1 max-w-xs">
                Once you place an order from the Cart or CartSphere AI, you can track or cancel it
                here anytime.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-4 px-5 py-2.5 rounded-lg bg-[#2874F0] hover:bg-[#1B5BC7] text-white text-xs font-bold transition"
              >
                Start Shopping
              </button>
            </div>
          ) : (
            orders.map((order) => {
              const isCancelled = order.status === 'cancelled';
              const usedCoins = Math.max(0, Number(order.coinDiscount) || 0);
              const earnedCoins = Math.max(0, Number(order.earnedCoins) || 0);
              const bonusCoins = Math.max(0, Number(order.bonusCoins) || 0);
              const refundCoins =
                typeof order.refundedCoins === 'number'
                  ? order.refundedCoins
                  : Math.floor(usedCoins / 2);
              const isConfirming = confirmingOrderId === order.id;

              return (
                <article
                  key={order.id}
                  className={`bg-white rounded-xl border shadow-sm overflow-hidden transition ${
                    isCancelled ? 'border-slate-200 opacity-90' : 'border-slate-200/90'
                  }`}
                >
                  {/* Order Top Bar */}
                  <div className="px-3.5 py-2.5 bg-slate-50 border-b border-slate-100 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-display text-xs font-extrabold text-[#172337]">
                        Order #{order.id}
                      </p>
                      <p className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5">
                        <Calendar className="w-3 h-3" />
                        {formatOrderDate(order.createdAt)}
                      </p>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wide shrink-0 ${
                        isCancelled
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      {isCancelled ? (
                        <>
                          <XCircle className="w-3 h-3" />
                          Cancelled
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-3 h-3" />
                          Order Placed
                        </>
                      )}
                    </span>
                  </div>

                  {/* Order Items */}
                  <div className="p-3.5 space-y-2.5">
                    {(order.items || []).map((entry, idx) => {
                      const catalogProduct = PRODUCTS.find((p) => p.id === entry.id);
                      const image = entry.image || catalogProduct?.image;
                      const unitPrice = entry.price ?? catalogProduct?.price;

                      return (
                        <div key={`${order.id}-${entry.id || idx}`} className="flex gap-3">
                          {image ? (
                            <button
                              type="button"
                              onClick={() => {
                                if (catalogProduct && onQuickView) {
                                  onClose();
                                  onQuickView(catalogProduct);
                                }
                              }}
                              className="w-14 h-14 rounded-lg overflow-hidden bg-slate-100 shrink-0 border border-slate-200/70"
                            >
                              <img
                                src={image}
                                alt={entry.name}
                                className="w-full h-full object-cover"
                              />
                            </button>
                          ) : (
                            <div className="w-14 h-14 rounded-lg bg-slate-100 shrink-0 flex items-center justify-center text-slate-400">
                              <Package className="w-5 h-5" />
                            </div>
                          )}

                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-[#172337] line-clamp-2 leading-snug">
                              {entry.name}
                            </p>
                            <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                              <span>Qty: {entry.qty || 1}</span>
                              {typeof unitPrice === 'number' && (
                                <span className="font-bold text-[#172337]">
                                  {formatINR(unitPrice * (entry.qty || 1))}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {/* Payment & SuperCoins Breakdown */}
                    <div className="pt-2.5 mt-2 border-t border-slate-100 space-y-1 text-[11px]">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-500">Total Paid</span>
                        <span className="font-display text-sm font-extrabold text-[#172337]">
                          {formatINR(order.payableTotal || 0)}
                        </span>
                      </div>

                      {usedCoins > 0 && (
                        <div className="flex justify-between items-center text-amber-800">
                          <span className="flex items-center gap-1">
                            <Coins className="w-3 h-3 text-amber-500" />
                            SuperCoins Used
                          </span>
                          <span className="font-bold">
                            {usedCoins} coins (−{formatINR(usedCoins)})
                          </span>
                        </div>
                      )}

                      {!isCancelled && earnedCoins > 0 && (
                        <div className="flex justify-between items-center text-[#388E3C]">
                          <span>SuperCoins Earned</span>
                          <span className="font-bold">
                            +{earnedCoins} coins
                            {bonusCoins > 0 ? ` (incl. +${bonusCoins} Plus bonus)` : ''}
                          </span>
                        </div>
                      )}

                      {isCancelled && (
                        <div className="mt-2 rounded-lg bg-rose-50 border border-rose-200 px-2.5 py-2 text-[11px] text-rose-800 space-y-0.5">
                          <p className="font-bold">
                            Cancelled
                            {order.cancelledAt ? ` on ${formatOrderDate(order.cancelledAt)}` : ''}
                          </p>
                          {usedCoins > 0 ? (
                            <p className="text-emerald-700 font-semibold">
                              +{refundCoins} SuperCoins returned (50% of {usedCoins} used)
                            </p>
                          ) : (
                            <p className="text-slate-600">No SuperCoins were used on this order.</p>
                          )}
                          {earnedCoins > 0 && (
                            <p className="text-rose-700">
                              −{earnedCoins} earned SuperCoins reversed.
                            </p>
                          )}
                          <p className="text-slate-600">
                            Excluded from CartSphere Plus product count.
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Cancel Action */}
                    {!isCancelled && (
                      <div className="pt-2">
                        {!isConfirming ? (
                          <button
                            type="button"
                            onClick={() => setConfirmingOrderId(order.id)}
                            className="w-full py-2 px-3 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold flex items-center justify-center gap-1.5 transition"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            Cancel Order
                          </button>
                        ) : (
                          <div className="rounded-lg bg-amber-50 border border-amber-300 p-3 space-y-2.5">
                            <div className="flex items-start gap-2 text-[11px] text-amber-950">
                              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                              <div>
                                <p className="font-bold">Confirm order cancellation?</p>
                                {usedCoins > 0 ? (
                                  <p className="mt-0.5">
                                    You used <strong>{usedCoins} SuperCoins</strong>.{' '}
                                    <strong>{refundCoins} SuperCoins</strong> (half) will be
                                    returned to your balance
                                    {earnedCoins > 0
                                      ? `, and ${earnedCoins} earned coins from this order will be reversed.`
                                      : '.'}
                                  </p>
                                ) : (
                                  <p className="mt-0.5">
                                    No SuperCoins were used on this order
                                    {earnedCoins > 0
                                      ? `. ${earnedCoins} earned coins from this order will be reversed.`
                                      : '.'}
                                  </p>
                                )}
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => setConfirmingOrderId(null)}
                                className="flex-1 py-1.5 px-2.5 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition"
                              >
                                Keep Order
                              </button>
                              <button
                                type="button"
                                onClick={() => handleConfirmCancel(order.id)}
                                className="flex-1 py-1.5 px-2.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition"
                              >
                                Yes, Cancel
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
}
