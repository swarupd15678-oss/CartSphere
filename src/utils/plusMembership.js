/**
 * CartSphere Plus Membership Tier Logic
 * Product count is strictly calculated from NON-CANCELLED orders (sum of item quantities).
 * Cancelled orders are excluded automatically.
 */

export const PLUS_TIERS = [
  {
    id: 'silver',
    name: 'Silver Member',
    shortName: 'Silver',
    minProducts: 200,
    freeDelivery: true,
    extraSuperCoins: 10,
    monthlyGiftCardPct: 0,
    youtubePremiumMonths: 0,
    badgeBg: 'bg-slate-200 text-slate-800',
    accentBorder: 'border-slate-300',
    accentBg: 'from-slate-50 to-slate-100',
    perks: [
      'Free delivery on every order',
      'Extra +10 SuperCoins added after every buy',
    ],
  },
  {
    id: 'gold',
    name: 'Gold Member',
    shortName: 'Gold',
    minProducts: 500,
    freeDelivery: true,
    extraSuperCoins: 50,
    monthlyGiftCardPct: 5,
    youtubePremiumMonths: 0,
    badgeBg: 'bg-amber-200 text-amber-950',
    accentBorder: 'border-amber-300',
    accentBg: 'from-amber-50 to-yellow-50',
    perks: [
      'Free delivery on every order',
      'Extra +50 SuperCoins added after every buy',
      '5% off gift card every month',
    ],
  },
  {
    id: 'platinum',
    name: 'Platinum Member',
    shortName: 'Platinum',
    minProducts: 1000,
    freeDelivery: true,
    extraSuperCoins: 50,
    monthlyGiftCardPct: 7,
    youtubePremiumMonths: 1,
    badgeBg: 'bg-indigo-600 text-white',
    accentBorder: 'border-indigo-300',
    accentBg: 'from-indigo-50 via-blue-50 to-purple-50',
    perks: [
      'Free delivery on every order',
      'Extra +50 SuperCoins added after every buy',
      '7% off gift card every month',
      'YouTube Premium for 1 month',
    ],
  },
];

/**
 * Counts total purchased products from non-cancelled orders only.
 */
export function countValidPurchasedProducts(orders) {
  if (!Array.isArray(orders)) return 0;
  return orders.reduce((total, order) => {
    if (!order || order.status === 'cancelled') return total;
    const orderQty = (order.items || []).reduce(
      (sum, item) => sum + Math.max(0, Number(item?.qty) || 1),
      0
    );
    return total + orderQty;
  }, 0);
}

/**
 * Computes the user's current CartSphere Plus membership status & perks.
 */
export function getPlusStatus(orders) {
  const validProductCount = countValidPurchasedProducts(orders);

  let currentTier = null;
  for (const tier of PLUS_TIERS) {
    if (validProductCount >= tier.minProducts) {
      currentTier = tier;
    }
  }

  const nextTier = PLUS_TIERS.find((tier) => validProductCount < tier.minProducts) || null;
  const productsToNext = nextTier ? Math.max(0, nextTier.minProducts - validProductCount) : 0;
  const progressPct = nextTier
    ? Math.min(100, Math.round((validProductCount / nextTier.minProducts) * 100))
    : 100;

  return {
    validProductCount,
    tierId: currentTier?.id || 'standard',
    tierName: currentTier?.name || 'Standard Member',
    shortName: currentTier?.shortName || 'Standard',
    currentTier,
    nextTier,
    productsToNext,
    progressPct,
    freeDelivery: Boolean(currentTier?.freeDelivery),
    extraSuperCoins: currentTier?.extraSuperCoins || 0,
    monthlyGiftCardPct: currentTier?.monthlyGiftCardPct || 0,
    youtubePremiumMonths: currentTier?.youtubePremiumMonths || 0,
  };
}
