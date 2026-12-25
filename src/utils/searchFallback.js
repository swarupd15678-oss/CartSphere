import { PRODUCTS } from '../data/products.js';

/**
 * Smart Fallback Dictionary for items not directly sold on CartSphere.
 * Maps unavailable queries to relevant available categories & curated product IDs.
 */
const FALLBACK_RULES = [
  {
    keywords: [
      'gas cylinder',
      'lpg',
      'cylinder',
      'gas stove',
      'chulha',
      'indane',
      'hp gas',
      'bharat gas',
      'gas pipe',
      'regulator',
      'burner',
      'stove',
      'kerosene',
      'matchbox',
      'lighter',
      'charcoal',
      'tandoor',
      'firewood',
    ],
    label: 'Cooking & Kitchen Essentials',
    message: (q) =>
      `"${q}" is currently unavailable, showing related Cooking & Kitchen Essentials you might need`,
    categories: ['Home & Kitchen'],
    productIds: ['kit-1', 'kit-2', 'kit-3', 'app-1', 'app-2', 'groc-1'],
  },
  {
    keywords: [
      'car',
      'bike',
      'scooter',
      'petrol',
      'diesel',
      'fuel',
      'tyre',
      'helmet',
      'vehicle',
      'motorcycle',
      'auto',
    ],
    label: 'Travel & Commute Essentials',
    message: (q) =>
      `"${q}" is currently unavailable on CartSphere, showing popular Travel & Commute Essentials instead`,
    categories: ['Electronics', 'Fashion'],
    productIds: ['fash-3', 'elec-1', 'elec-2', 'elec-3', 'fash-1'],
  },
  {
    keywords: [
      'sofa',
      'bed',
      'mattress',
      'table',
      'chair',
      'almirah',
      'wardrobe',
      'cupboard',
      'furniture',
      'desk',
      'curtain',
    ],
    label: 'Home Upgrades & Appliances',
    message: (q) =>
      `"${q}" is currently unavailable, showing top-rated Home Upgrades & Appliances you might like`,
    categories: ['Appliances', 'Home & Kitchen'],
    productIds: ['app-3', 'app-1', 'app-2', 'kit-1', 'kit-2', 'kit-3'],
  },
  {
    keywords: [
      'medicine',
      'tablet',
      'syrup',
      'pharmacy',
      'prescription',
      'insulin',
      'paracetamol',
      'pill',
      'doctor',
      'bandage',
      'sanitizer',
    ],
    label: 'Self-Care & Wellness Picks',
    message: (q) =>
      `"${q}" is not sold on CartSphere, showing related Self-Care & Wellness Picks instead`,
    categories: ['Beauty', 'Grocery'],
    productIds: ['beau-1', 'beau-2', 'beau-3', 'groc-3', 'app-3'],
  },
  {
    keywords: [
      'gold',
      'diamond',
      'ring',
      'necklace',
      'silver',
      'jewellery',
      'jewelry',
      'flight',
      'train',
      'ticket',
      'hotel',
      'property',
      'house',
    ],
    label: 'Trending Bestsellers & Gift Ideas',
    message: (q) =>
      `"${q}" is currently unavailable, showing Trending Bestsellers & Popular Picks you may love`,
    categories: ['Mobiles', 'Electronics', 'Fashion'],
    productIds: ['elec-2', 'elec-1', 'mob-2', 'fash-1', 'fash-2', 'lap-1'],
  },
  {
    keywords: ['tv', 'television', 'fridge', 'refrigerator', 'washing machine', 'ac', 'air conditioner', 'cooler'],
    label: 'Smart Appliances & Electronics',
    message: (q) =>
      `"${q}" is currently out of stock, showing related Smart Appliances & Electronics you might need`,
    categories: ['Appliances', 'Electronics'],
    productIds: ['app-3', 'app-1', 'app-2', 'elec-1', 'elec-2', 'lap-1'],
  },
];

/**
 * Performs real-time catalog search with smart fallback logic.
 * Never returns an empty state for buyer searches.
 */
export function smartSearchProducts(rawQuery, selectedCategory = 'all') {
  const query = (rawQuery || '').trim();
  const basePool =
    selectedCategory && selectedCategory !== 'all'
      ? PRODUCTS.filter((p) => p.category === selectedCategory)
      : PRODUCTS;

  if (!query) {
    return {
      results: basePool,
      isFallback: false,
      fallbackLabel: '',
      fallbackMessage: '',
      query: '',
    };
  }

  const q = query.toLowerCase();
  const tokens = q.split(/\s+/).filter((t) => t.length > 1);

  // If the query specifically matches a classic unavailable fallback phrase,
  // prioritize the curated fallback banner right away so e.g. "gas cylinder"
  // doesn't accidentally match a single vague tag and miss the helpful kitchen banner.
  const exactUnavailableRule = FALLBACK_RULES.find((rule) =>
    rule.keywords.some((kw) => q.includes(kw) || kw.includes(q))
  );

  // Direct catalog scoring
  const scored = PRODUCTS.map((product) => {
    const haystackName = product.name.toLowerCase();
    const haystackBrand = product.brand.toLowerCase();
    const haystackCat = product.category.toLowerCase();
    const haystackTags = product.tags.map((t) => t.toLowerCase());
    const haystackDesc = product.description.toLowerCase();

    let score = 0;
    if (haystackName.includes(q)) score += 10;
    if (haystackBrand.includes(q)) score += 8;
    if (haystackCat.includes(q)) score += 7;
    if (haystackTags.some((t) => t === q)) score += 9;
    else if (haystackTags.some((t) => t.includes(q) && q.length >= 3)) score += 6;
    if (haystackDesc.includes(q) && q.length >= 4) score += 3;

    for (const token of tokens) {
      if (haystackName.includes(token)) score += 3;
      if (haystackCat.includes(token)) score += 2;
      if (haystackTags.some((t) => t.includes(token))) score += 2.5;
    }

    return { product, score };
  })
    .filter((entry) => entry.score >= 3)
    .sort((a, b) => b.score - a.score);

  // For specific unavailable keywords (like "gas cylinder", "lpg", "stove"),
  // always surface the fallback recommendation set with a clear banner.
  const isExplicitlyUnavailable =
    exactUnavailableRule &&
    exactUnavailableRule.keywords.some((kw) => q.includes(kw));

  if (isExplicitlyUnavailable) {
    const idSet = new Set(exactUnavailableRule.productIds);
    const curated = exactUnavailableRule.productIds
      .map((id) => PRODUCTS.find((p) => p.id === id))
      .filter(Boolean);
    const extras = PRODUCTS.filter(
      (p) => !idSet.has(p.id) && exactUnavailableRule.categories.includes(p.category)
    );
    return {
      results: [...curated, ...extras],
      isFallback: true,
      fallbackLabel: exactUnavailableRule.label,
      fallbackMessage: exactUnavailableRule.message(query),
      query,
    };
  }

  if (scored.length > 0) {
    let matches = scored.map((s) => s.product);
    if (selectedCategory && selectedCategory !== 'all') {
      const catFiltered = matches.filter((p) => p.category === selectedCategory);
      if (catFiltered.length > 0) matches = catFiltered;
    }
    return {
      results: matches,
      isFallback: false,
      fallbackLabel: '',
      fallbackMessage: '',
      query,
    };
  }

  // Fallback dictionary partial keyword check
  if (exactUnavailableRule) {
    const curated = exactUnavailableRule.productIds
      .map((id) => PRODUCTS.find((p) => p.id === id))
      .filter(Boolean);
    return {
      results: curated,
      isFallback: true,
      fallbackLabel: exactUnavailableRule.label,
      fallbackMessage: exactUnavailableRule.message(query),
      query,
    };
  }

  // Universal fallback: never show an empty screen
  const popular = PRODUCTS.filter((p) => p.isBestSeller || p.isDealOfDay).slice(0, 6);
  return {
    results: popular,
    isFallback: true,
    fallbackLabel: 'Popular Deals & Bestsellers',
    fallbackMessage: `"${query}" is currently unavailable, showing Popular Deals & Bestsellers you might like instead`,
    query,
  };
}

/**
 * Computes "Frequently Bought Together" / related recommendations for a product or list of products.
 */
export function getRelatedRecommendations(seedProducts, excludeIds = [], limit = 4) {
  const seeds = Array.isArray(seedProducts) ? seedProducts.filter(Boolean) : [seedProducts].filter(Boolean);
  const exclude = new Set([...excludeIds, ...seeds.map((s) => s.id)]);

  const priority = [];
  const seen = new Set();

  // 1. Explicit relatedIds first
  for (const seed of seeds) {
    for (const rid of seed.relatedIds || []) {
      if (!exclude.has(rid) && !seen.has(rid)) {
        const found = PRODUCTS.find((p) => p.id === rid);
        if (found) {
          priority.push(found);
          seen.add(rid);
        }
      }
    }
  }

  // 2. Same category items next
  if (priority.length < limit) {
    const seedCategories = new Set(seeds.map((s) => s.category));
    for (const product of PRODUCTS) {
      if (!exclude.has(product.id) && !seen.has(product.id) && seedCategories.has(product.category)) {
        priority.push(product);
        seen.add(product.id);
        if (priority.length >= limit) break;
      }
    }
  }

  // 3. Top rated bestsellers as filler
  if (priority.length < limit) {
    for (const product of PRODUCTS) {
      if (!exclude.has(product.id) && !seen.has(product.id) && product.isBestSeller) {
        priority.push(product);
        seen.add(product.id);
        if (priority.length >= limit) break;
      }
    }
  }

  return priority.slice(0, limit);
}
