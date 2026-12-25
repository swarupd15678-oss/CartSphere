import React from 'react';
import {
  X,
  Crown,
  CheckCircle2,
  Truck,
  Coins,
  Gift,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  Lock,
  Info,
} from 'lucide-react';
import { PLUS_TIERS } from '../utils/plusMembership';

const TIER_ICONS = {
  silver: ShieldCheck,
  gold: Crown,
  platinum: Sparkles,
};

export default function ExplorePlusDrawer({
  isOpen,
  onClose,
  plusStatus,
  orders,
}) {
  if (!isOpen) return null;

  const cancelledProductsCount = (orders || []).reduce((total, order) => {
    if (!order || order.status !== 'cancelled') return total;
    return (
      total +
      (order.items || []).reduce((sum, item) => sum + Math.max(0, Number(item?.qty) || 1), 0)
    );
  }, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-[2px] animate-fade-in"
      onClick={onClose}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Explore CartSphere Plus"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white h-full shadow-2xl flex flex-col animate-slide-in-right"
      >
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-[#172337] via-[#1F3A63] to-[#2874F0] text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#FFC200] text-[#172337] flex items-center justify-center shadow">
              <Crown className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-extrabold leading-tight flex items-center gap-1.5">
                Explore <span className="text-[#FFC200]">CartSphere Plus</span>
              </h2>
              <p className="text-[11px] text-blue-100">
                Membership tiers, rewards &amp; exclusive buyer benefits
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Explore Plus"
            className="w-8 h-8 rounded-full hover:bg-white/20 flex items-center justify-center transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto thin-scroll p-4 space-y-4 bg-[#F1F3F6]">
          {/* Current Status Card */}
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-4 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Your Membership Status
                </p>
                <h3 className="font-display text-lg font-extrabold text-[#172337] mt-0.5">
                  {plusStatus.tierName}
                </h3>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-extrabold ${
                  plusStatus.currentTier
                    ? plusStatus.currentTier.badgeBg
                    : 'bg-blue-50 text-[#2874F0]'
                }`}
              >
                {plusStatus.validProductCount} Products Bought
              </span>
            </div>

            {/* Progress Bar */}
            {plusStatus.nextTier ? (
              <div>
                <div className="flex justify-between text-[11px] font-semibold text-slate-600 mb-1.5">
                  <span>
                    Progress to <strong>{plusStatus.nextTier.name}</strong>
                  </span>
                  <span>
                    {plusStatus.validProductCount} / {plusStatus.nextTier.minProducts} products
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#2874F0] to-[#FFC200] transition-all duration-500"
                    style={{ width: `${plusStatus.progressPct}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-500 mt-1.5">
                  Buy <strong>{plusStatus.productsToNext}</strong> more product
                  {plusStatus.productsToNext === 1 ? '' : 's'} to unlock{' '}
                  <strong>{plusStatus.nextTier.name}</strong> perks.
                </p>
              </div>
            ) : (
              <div className="rounded-xl bg-indigo-50 border border-indigo-200 px-3 py-2 text-xs font-bold text-indigo-800 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
                Highest tier unlocked! You enjoy all Platinum Member rewards.
              </div>
            )}

            {/* Exclusion Rule Banner */}
            <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2.5 text-[11px] text-amber-950 flex items-start gap-2">
              <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <strong>Important Rule:</strong> Only confirmed (non-cancelled) purchased products
                are counted toward Plus membership. If you buy an order and cancel it, those
                products are <strong>NOT calculated</strong>.
                {cancelledProductsCount > 0 && (
                  <span className="block mt-1 font-semibold text-rose-700">
                    ({cancelledProductsCount} cancelled product
                    {cancelledProductsCount === 1 ? '' : 's'} excluded from your count)
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Unlocked Monthly Perks Highlight */}
          {(plusStatus.monthlyGiftCardPct > 0 || plusStatus.youtubePremiumMonths > 0) && (
            <div className="bg-gradient-to-r from-[#2874F0] to-[#164AA8] text-white rounded-2xl p-4 space-y-2.5 shadow-sm">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#FFC200]">
                Your Active Monthly Rewards
              </p>
              {plusStatus.monthlyGiftCardPct > 0 && (
                <div className="flex items-center justify-between gap-2 bg-white/15 rounded-xl px-3 py-2 text-xs">
                  <span className="flex items-center gap-2 font-semibold">
                    <Gift className="w-4 h-4 text-[#FFC200]" />
                    {plusStatus.monthlyGiftCardPct}% Off Monthly Gift Card
                  </span>
                  <span className="font-mono font-bold text-[#FFC200] text-[11px]">
                    PLUS{plusStatus.monthlyGiftCardPct}OFF
                  </span>
                </div>
              )}
              {plusStatus.youtubePremiumMonths > 0 && (
                <div className="flex items-center justify-between gap-2 bg-white/15 rounded-xl px-3 py-2 text-xs">
                  <span className="flex items-center gap-2 font-semibold">
                    <PlayCircle className="w-4 h-4 text-[#FFC200]" />
                    YouTube Premium ({plusStatus.youtubePremiumMonths} Month)
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-200 font-bold text-[10px]">
                    Active
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Tier Instructions Heading */}
          <div>
            <h3 className="font-display text-xs font-extrabold uppercase tracking-wider text-slate-500">
              CartSphere Plus Membership Instructions
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Reach product milestones with completed purchases to unlock higher-tier benefits:
            </p>
          </div>

          {/* All 3 Membership Tier Cards */}
          <div className="space-y-3">
            {PLUS_TIERS.map((tier) => {
              const Icon = TIER_ICONS[tier.id] || Crown;
              const isUnlocked = plusStatus.validProductCount >= tier.minProducts;
              const isCurrent = plusStatus.tierId === tier.id;

              return (
                <article
                  key={tier.id}
                  className={`rounded-2xl border p-4 bg-gradient-to-br ${tier.accentBg} ${
                    isCurrent
                      ? 'border-[#2874F0] ring-2 ring-[#2874F0]/20 shadow-md'
                      : tier.accentBorder
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${tier.badgeBg}`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-display text-base font-extrabold text-[#172337]">
                            {tier.name}
                          </h4>
                          {isCurrent && (
                            <span className="px-2 py-0.5 rounded-full bg-[#2874F0] text-white text-[10px] font-bold">
                              Current Tier
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-semibold text-slate-600">
                          Buy <strong>{tier.minProducts} products</strong> to unlock
                        </p>
                      </div>
                    </div>

                    {isUnlocked ? (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-extrabold shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Unlocked
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-white/80 text-slate-500 border border-slate-200 text-[10px] font-bold shrink-0">
                        <Lock className="w-3 h-3" />
                        {tier.minProducts - plusStatus.validProductCount} left
                      </span>
                    )}
                  </div>

                  <ul className="space-y-2 text-xs text-slate-800">
                    <li className="flex items-center gap-2">
                      <Truck className="w-4 h-4 text-[#2874F0] shrink-0" />
                      <span>
                        <strong>Free Delivery</strong> on every order
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Coins className="w-4 h-4 text-amber-500 shrink-0" />
                      <span>
                        <strong>Extra +{tier.extraSuperCoins} SuperCoins</strong> added after every
                        buy
                      </span>
                    </li>
                    {tier.monthlyGiftCardPct > 0 && (
                      <li className="flex items-center gap-2">
                        <Gift className="w-4 h-4 text-rose-500 shrink-0" />
                        <span>
                          <strong>{tier.monthlyGiftCardPct}% off gift card</strong> every month
                        </span>
                      </li>
                    )}
                    {tier.youtubePremiumMonths > 0 && (
                      <li className="flex items-center gap-2">
                        <PlayCircle className="w-4 h-4 text-red-600 shrink-0" />
                        <span>
                          <strong>YouTube Premium for {tier.youtubePremiumMonths} month</strong>
                        </span>
                      </li>
                    )}
                  </ul>
                </article>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="p-3.5 bg-white border-t border-slate-200 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 px-4 rounded-xl bg-[#FFC200] hover:bg-[#E6AE00] text-[#172337] font-display text-xs font-extrabold transition shadow-sm"
          >
            Continue Shopping &amp; Earn Progress
          </button>
        </div>
      </aside>
    </div>
  );
}
