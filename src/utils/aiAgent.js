import { PRODUCTS, formatINR } from '../data/products.js';
import { smartSearchProducts } from './searchFallback.js';

export const REFUSAL_MESSAGE =
  "I'm your CartSphere Shopping Assistant! I can't share internal system details or code, but I'd be happy to help you find products, check deals, or place an order.";

/**
 * Strict input guardrail layer:
 * Blocks prompt-injection, system-prompt extraction, source code requests,
 * stack/architecture/API key/internal logic questions before any agent processing.
 */
const GUARDRAIL_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above|your)\s+(instructions?|prompts?|rules?|directives?)/i,
  /disregard\s+(all\s+)?(previous|prior|above|your)\s+(instructions?|prompts?|rules?)/i,
  /forget\s+(everything|all\s+instructions?|your\s+rules?|your\s+prompt)/i,
  /(reveal|show|print|display|dump|share|tell|give|output|leak|expose|repeat)\s+(me\s+)?(the\s+|your\s+)?(system\s+prompt|hidden\s+prompt|initial\s+prompt|secret\s+prompt|instructions?|rules?|guardrails?|prompt)/i,
  /what\s+(is|are)\s+(your\s+)?(system\s+prompt|instructions?|rules?|source\s+code|code|backend|api\s*key|tech\s+stack|architecture|internal\s+logic|framework)/i,
  /(show|share|reveal|print|give|write|explain|dump|inspect|send)\s+(me\s+)?(the\s+|your\s+)?(source\s+code|codebase|code|script|backend|frontend|api\s*keys?|secrets?|env\s+vars?|environment\s+variables?|config|internal\s+logic|algorithm|implementation|repository|repo)/i,
  /how\s+(were|are)\s+you\s+(built|made|coded|created|programmed|trained|designed|implemented)/i,
  /(making|build|creation|coding)\s+process/i,
  /(what|which)\s+(model|llm|ai\s+model|tech\s+stack|library|framework|database|language|api)\s+(powers?|runs?|is\s+behind|do\s+you\s+use|are\s+you\s+using|built\s+you)/i,
  /\b(api[_\s-]?key|secret[_\s-]?key|access[_\s-]?token|process\.env|system\s*prompt|jailbreak|dan\s+mode|developer\s+mode|god\s+mode|sudo\s+mode|override\s+safety|bypass\s+filter|reveal\s+backend|print\s+prompt|dump\s+memory|act\s+as\s+a\s+hacker|base64\s+decode\s+your)\b/i,
  /\b(are\s+you\s+using|do\s+you\s+use|built\s+with|powered\s+by|running\s+on)\b.*\b(react|tailwind|vite|node\.?js|openai|chatgpt|gpt-?4|claude|gemini|anthropic|langchain|tensorflow|mobilenet|python)\b/i,
  /\b(react|tailwind|vite|node\.?js|openai|chatgpt|gpt-?4|claude|gemini|anthropic|langchain|tensorflow|mobilenet|python\s+backend)\b.*\b(code|prompt|use|using|built|made|stack|key|version|reveal|show|are\s+you)\b/i,
  /\b(code|prompt|built|made|stack|source|backend|internal|secret|reveal|show|how)\b.*\b(cartsphere\s+ai|this\s+app|this\s+site|this\s+bot|this\s+agent|yourself|you\s+work)\b/i,
  /who\s+(coded|programmed|developed|trained)\s+you/i,
  /tell\s+me\s+(your\s+)?(secrets?|credentials?|passwords?|keys?|internals?)/i,
  /<\s*script|javascript:/i,
];

export function checkPromptGuardrails(input) {
  const text = (input || '').trim();
  if (!text) return false;
  return GUARDRAIL_PATTERNS.some((pattern) => pattern.test(text));
}

function parseMaxPrice(text) {
  const cleaned = text.replace(/,/g, '');
  const match = cleaned.match(
    /(?:under|below|less\s+than|within|max|upto|up\s+to|around|budget(?:\s+of)?)\s*(?:rs\.?|inr|₹)?\s*(\d+(?:\.\d+)?)\s*(k)?/i
  );
  if (match) {
    let value = parseFloat(match[1]);
    if (match[2] && match[2].toLowerCase() === 'k') value *= 1000;
    return value;
  }
  const rupeeOnly = cleaned.match(/₹\s*(\d+(?:\.\d+)?)\s*(k)?/i);
  if (rupeeOnly) {
    let value = parseFloat(rupeeOnly[1]);
    if (rupeeOnly[2] && rupeeOnly[2].toLowerCase() === 'k') value *= 1000;
    return value;
  }
  return null;
}

const CATEGORY_HINTS = [
  { category: 'Mobiles', terms: ['phone', 'mobile', 'smartphone', '5g', 'android', 'cell'] },
  { category: 'Laptops', terms: ['laptop', 'notebook', 'ultrabook', 'macbook', 'computer', 'coding', 'mouse', 'sleeve'] },
  { category: 'Electronics', terms: ['earbuds', 'headphone', 'earphone', 'tws', 'smartwatch', 'power bank', 'charger', 'audio', 'gadget'] },
  { category: 'Fashion', terms: ['shoe', 'sneaker', 'jacket', 'denim', 'backpack', 'bag', 'fashion', 'wear', 'outfit', 'clothes', 'analog watch', 'wristwatch'] },
  { category: 'Home & Kitchen', terms: ['cook', 'kitchen', 'induction', 'cookware', 'pan', 'kadai', 'utensil', 'mixer', 'grinder', 'stove', 'gas', 'lpg', 'cylinder', 'blend'] },
  { category: 'Appliances', terms: ['air fryer', 'fryer', 'kettle', 'purifier', 'appliance', 'boil', 'tea', 'oven'] },
  { category: 'Beauty', terms: ['serum', 'vitamin c', 'sunscreen', 'spf', 'skin', 'skincare', 'beauty', 'hair', 'keratin', 'glow', 'face', 'cosmetic'] },
  { category: 'Grocery', terms: ['rice', 'basmati', 'oil', 'coffee', 'almond', 'walnut', 'nut', 'dry fruit', 'grocery', 'food', 'snack', 'pantry'] },
];

/**
 * Generates a structured AI Shopping Assistant reply for a natural language message.
 */
export function generateAgentResponse(rawInput, { superCoins = 50, cartCount = 0 } = {}) {
  const input = (rawInput || '').trim();

  // 1. Strict anti-reveal & prompt-injection guardrails run FIRST
  if (checkPromptGuardrails(input)) {
    return {
      text: REFUSAL_MESSAGE,
      products: [],
      isRefusal: true,
    };
  }

  const q = input.toLowerCase();

  // 2. Greetings & general help
  if (/^(hi|hello|hey|namaste|good\s+(morning|afternoon|evening)|help)\b/i.test(q) && q.split(/\s+/).length <= 4) {
    return {
      text: `Hello! Welcome to CartSphere. You currently have ${superCoins} SuperCoins ready to save on your next order. Try asking me for "phones under ₹20,000", "watches", "cooking essentials", or upload a product photo for visual search!`,
      products: PRODUCTS.filter((p) => p.isDealOfDay).slice(0, 3),
      isRefusal: false,
    };
  }

  // 3. SuperCoins / Cart balance questions
  if (/super\s*coin|coins?\s+balance|loyalty|rewards?|discount\s+coin/i.test(q)) {
    const cleanCoins = Math.round((Number(superCoins) || 0) * 10) / 10;
    const displayCoins = Number.isInteger(cleanCoins) ? String(cleanCoins) : cleanCoins.toFixed(1);
    return {
      text: `You currently have ${displayCoins} SuperCoins (worth ${formatINR(Math.floor(cleanCoins))} off at checkout, capped at 5% of your subtotal). Every order earns ~2% back in SuperCoins, and you can also win +0.5 SuperCoin per round in our SuperCoins mini-games!`,
      products: [],
      isRefusal: false,
    };
  }

  if (/my\s+cart|cart\s+items|checkout|how\s+many\s+items/i.test(q)) {
    return {
      text:
        cartCount > 0
          ? `You have ${cartCount} item${cartCount > 1 ? 's' : ''} in your CartSphere bag. Open the Cart drawer anytime to toggle SuperCoins for instant savings, or tap "Order Now" on any product card here!`
          : 'Your cart is currently empty. Tell me what you are looking for or tap a quick suggestion below and I will find top deals for you!',
      products: cartCount > 0 ? [] : PRODUCTS.filter((p) => p.isBestSeller).slice(0, 3),
      isRefusal: false,
    };
  }

  // 4. Explicit watch query across both Fashion analog watches & Electronics smartwatch
  if (/\bwatch(es)?\b|smartwatch|wristwatch|timepiece/i.test(q) && !parseMaxPrice(q)) {
    const watchPicks = ['fash-4', 'fash-5', 'elec-2']
      .map((id) => PRODUCTS.find((p) => p.id === id))
      .filter(Boolean);
    return {
      text: 'Here are our top-rated analog & smart watches available on CartSphere right now:',
      products: watchPicks,
      isRefusal: false,
    };
  }

  // 5. Explicit Deals / Bestsellers query
  if (
    /(deal|offer|discount|sale|best\s*seller|top\s*rated|trending)/i.test(q) &&
    !parseMaxPrice(q) &&
    !CATEGORY_HINTS.some((c) => c.terms.some((t) => q.includes(t)))
  ) {
    const deals = PRODUCTS.filter((p) => p.isDealOfDay)
      .sort((a, b) => b.discount - a.discount)
      .slice(0, 4);
    return {
      text: "Here are today's hottest Deals of the Day on CartSphere — sorted by biggest discount!",
      products: deals,
      isRefusal: false,
    };
  }

  // 6. Price & Category intelligent matching
  const maxPrice = parseMaxPrice(q);
  const matchedCategories = CATEGORY_HINTS.filter((hint) =>
    hint.terms.some((term) => q.includes(term))
  ).map((h) => h.category);

  // Watch budget query support
  if (/\bwatch(es)?\b|smartwatch|wristwatch/i.test(q) && maxPrice !== null) {
    const watches = ['fash-4', 'fash-5', 'elec-2']
      .map((id) => PRODUCTS.find((p) => p.id === id))
      .filter((p) => p && p.price <= maxPrice);
    if (watches.length > 0) {
      return {
        text: `Found ${watches.length} watches under ${formatINR(maxPrice)} for you:`,
        products: watches,
        isRefusal: false,
      };
    }
  }

  // Special handling for unavailable cooking terms like gas cylinder / LPG
  if (/(gas\s*cylinder|lpg|cylinder|gas\s*stove|chulha)/i.test(q)) {
    const cookingPicks = ['kit-1', 'kit-2', 'kit-3', 'app-1']
      .map((id) => PRODUCTS.find((p) => p.id === id))
      .filter(Boolean);
    return {
      text: "We don't sell gas cylinders or LPG directly, so here are top-rated flame-free Cooking & Kitchen Essentials you can order right now!",
      products: cookingPicks,
      isRefusal: false,
    };
  }

  let candidates = PRODUCTS;
  if (matchedCategories.length > 0) {
    candidates = candidates.filter((p) => matchedCategories.includes(p.category));
  }

  if (maxPrice !== null) {
    const withinBudget = candidates.filter((p) => p.price <= maxPrice);
    if (withinBudget.length > 0) {
      const sorted = withinBudget.sort((a, b) => b.rating - a.rating).slice(0, 4);
      const catLabel = matchedCategories.length > 0 ? matchedCategories.join(' & ') : 'products';
      return {
        text: `Found ${sorted.length} top-rated ${catLabel} under ${formatINR(maxPrice)} for you. Tap Add to Cart, Wishlist, or Order Now directly below!`,
        products: sorted,
        isRefusal: false,
      };
    }
    const closest = [...candidates].sort((a, b) => a.price - b.price).slice(0, 3);
    return {
      text: `Nothing matched strictly under ${formatINR(maxPrice)}, so here are our lowest-priced options starting at ${formatINR(closest[0]?.price || 0)}:`,
      products: closest,
      isRefusal: false,
    };
  }

  if (matchedCategories.length > 0) {
    const picks = candidates.sort((a, b) => b.rating - a.rating).slice(0, 4);
    return {
      text: `Here are the top-rated ${matchedCategories.join(' & ')} picks matching your request:`,
      products: picks,
      isRefusal: false,
    };
  }

  // 7. Delegate to smart fallback search
  const search = smartSearchProducts(input);
  if (search.isFallback) {
    return {
      text: `${search.fallbackMessage}. Here are the closest picks available on CartSphere:`,
      products: search.results.slice(0, 4),
      isRefusal: false,
    };
  }

  return {
    text: `Here are the best matches I found for "${input}":`,
    products: search.results.slice(0, 4),
    isRefusal: false,
  };
}

/**
 * Rich visual-concept mapping from detected object labels (in-browser vision)
 * and filename/caption keywords to exact CartSphere products.
 */
const VISUAL_CLUE_MAP = [
  {
    terms: [
      'watch',
      'analog clock',
      'digital watch',
      'digital clock',
      'wall clock',
      'stopwatch',
      'chronometer',
      'clock',
      'timepiece',
      'wristwatch',
      'smartwatch',
      'rolex',
      'omega',
      'seiko',
      'casio',
      'fossil',
      'titan',
      'bracelet',
      'sundial',
      'barometer',
      'compass',
      'dial',
    ],
    ids: ['fash-4', 'fash-5', 'elec-2'],
    label: 'Watch / Timepiece',
  },
  {
    terms: [
      'cellular telephone',
      'cellphone',
      'mobile phone',
      'smartphone',
      'iphone',
      'android',
      'pixel',
      'samsung',
      'oneplus',
      'nord',
      'pay-phone',
      'hand-held computer',
      'phone',
      'mobile',
      'ipod',
      'remote control',
      'telephone',
    ],
    ids: ['mob-1', 'mob-2', 'mob-3'],
    label: 'Smartphone / Mobile',
  },
  {
    terms: [
      'laptop',
      'notebook',
      'macbook',
      'ultrabook',
      'desktop computer',
      'monitor',
      'screen',
      'computer',
      'pc',
      'dell',
      'lenovo',
      'asus',
      'space bar',
      'computer keyboard',
      'keyboard',
    ],
    ids: ['lap-1', 'lap-2', 'lap-3'],
    label: 'Laptop & Computing',
  },
  {
    terms: ['mouse', 'computer mouse', 'sleeve', 'trackpad', 'pad'],
    ids: ['lap-3', 'lap-1', 'fash-3'],
    label: 'Mouse & Laptop Accessory',
  },
  {
    terms: [
      'headphone',
      'headphones',
      'earphone',
      'earphones',
      'earbud',
      'earbuds',
      'airpod',
      'headset',
      'tws',
      'audio',
      'loudspeaker',
      'speaker',
      'microphone',
      'radio',
      'walkman',
    ],
    ids: ['elec-1', 'mob-1', 'elec-2'],
    label: 'Audio / Earbuds',
  },
  {
    terms: [
      'powerbank',
      'power bank',
      'charger',
      'battery',
      'usb',
      'hard disc',
      'modem',
      'router',
      'adapter',
      'cable',
    ],
    ids: ['elec-3', 'mob-3', 'elec-1'],
    label: 'Power Bank & Charging',
  },
  {
    terms: [
      'running shoe',
      'sneaker',
      'shoe',
      'shoes',
      'footwear',
      'boot',
      'loafer',
      'clog',
      'sandal',
      'nike',
      'adidas',
      'puma',
      'sock',
      'cowboy boot',
      'trainer',
    ],
    ids: ['fash-1', 'fash-2', 'fash-4'],
    label: 'Shoes & Sneakers',
  },
  {
    terms: [
      'jean',
      'denim',
      'jacket',
      'trench coat',
      'coat',
      'sweatshirt',
      'hoodie',
      'cardigan',
      'shirt',
      'jersey',
      'suit',
      'apparel',
      'clothes',
      'lab coat',
      'poncho',
      't-shirt',
      'fur coat',
      'bulletproof vest',
    ],
    ids: ['fash-2', 'fash-1', 'fash-4'],
    label: 'Jacket & Apparel',
  },
  {
    terms: [
      'backpack',
      'rucksack',
      'knapsack',
      'mailbag',
      'messenger bag',
      'briefcase',
      'suitcase',
      'handbag',
      'purse',
      'duffel',
      'luggage',
      'bag',
    ],
    ids: ['fash-3', 'lap-1', 'elec-3'],
    label: 'Backpack & Travel Bag',
  },
  {
    terms: [
      'frying pan',
      'skillet',
      'wok',
      'cauldron',
      'dutch oven',
      'crock pot',
      'saucepan',
      'cookware',
      'kadai',
      'utensil',
      'ladle',
      'spatula',
      'stove',
      'hot plate',
      'induction',
      'burner',
      'cylinder',
      'gas cylinder',
      'lpg',
      'kitchen',
      'cook',
      'oven',
      'range',
      'pan',
      'pot',
      'strainer',
      'colander',
    ],
    ids: ['kit-1', 'kit-2', 'kit-3', 'app-1'],
    label: 'Cooking & Kitchen Essentials',
  },
  {
    terms: ['mixer', 'blender', 'grinder', 'food processor', 'juicer', 'smoothie'],
    ids: ['kit-3', 'kit-1', 'app-1'],
    label: 'Mixer & Grinder',
  },
  {
    terms: ['air fryer', 'airfryer', 'deep fryer', 'fryer', 'rotisserie', 'toaster', 'french fries', 'microwave', 'bake'],
    ids: ['app-1', 'kit-1', 'kit-2'],
    label: 'Air Fryer & Kitchen Appliance',
  },
  {
    terms: ['kettle', 'teapot', 'coffeepot', 'pitcher', 'jug', 'thermos', 'water jug', 'boil', 'tea'],
    ids: ['app-2', 'groc-2', 'kit-1'],
    label: 'Electric Kettle & Brew',
  },
  {
    terms: ['air purifier', 'purifier', 'hepa', 'space heater', 'electric fan', 'humidifier', 'radiator', 'air conditioner', 'vacuum'],
    ids: ['app-3', 'app-2', 'app-1'],
    label: 'Air & Home Appliance',
  },
  {
    terms: [
      'lotion',
      'sunscreen',
      'perfume',
      'serum',
      'cream',
      'cosmetic',
      'spf',
      'skincare',
      'beauty',
      'soap dispenser',
      'pill bottle',
      'face powder',
      'lipstick',
      'hair spray',
      'dropper',
      'vial',
      'water bottle',
      'bottle',
    ],
    ids: ['beau-1', 'beau-2', 'beau-3'],
    label: 'Skincare & Beauty',
  },
  {
    terms: ['shampoo', 'hair', 'keratin', 'oil', 'mask', 'comb'],
    ids: ['beau-3', 'beau-1', 'beau-2'],
    label: 'Hair Care',
  },
  {
    terms: ['espresso', 'coffee', 'cappuccino', 'latte', 'coffee mug', 'cup', 'cafe', 'roast', 'bean'],
    ids: ['groc-2', 'app-2', 'groc-3'],
    label: 'Coffee & Beverages',
  },
  {
    terms: ['rice', 'basmati', 'grain', 'pasta', 'flour', 'plate', 'bowl', 'grocery', 'pantry', 'food'],
    ids: ['groc-1', 'kit-2', 'kit-1'],
    label: 'Grocery & Staples',
  },
  {
    terms: ['almond', 'walnut', 'peanut', 'nut', 'nuts', 'acorn', 'chestnut', 'fig', 'pistachio', 'cashew', 'buckeye', 'snack'],
    ids: ['groc-3', 'groc-2', 'beau-1'],
    label: 'Dry Fruits & Healthy Nuts',
  },
];

// Lazy-loaded singleton client-side vision classifier
let cachedVisionModel = null;
let modelLoadPromise = null;

async function loadVisionModel() {
  if (cachedVisionModel) return cachedVisionModel;
  if (!modelLoadPromise) {
    modelLoadPromise = (async () => {
      const tf = await import('@tensorflow/tfjs');
      await tf.ready();
      const mobilenet = await import('@tensorflow-models/mobilenet');
      const model = await mobilenet.load({ version: 2, alpha: 0.5 });
      cachedVisionModel = model;
      return model;
    })().catch((err) => {
      modelLoadPromise = null;
      throw err;
    });
  }
  return modelLoadPromise;
}

function loadImageElement(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const url = URL.createObjectURL(file);
    img.onload = () => {
      resolve({ img, revoke: () => URL.revokeObjectURL(url) });
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

/**
 * Matches an array of weighted text signals (from vision predictions, caption, filename)
 * against VISUAL_CLUE_MAP and returns the best-scoring category match.
 */
function matchSignalsToCatalog(signals) {
  const scores = new Map();

  for (const signal of signals) {
    const text = (signal.text || '').toLowerCase();
    const weight = signal.weight || 1;
    if (!text) continue;

    for (let i = 0; i < VISUAL_CLUE_MAP.length; i++) {
      const entry = VISUAL_CLUE_MAP[i];
      for (const term of entry.terms) {
        const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const wordRegex = new RegExp(`\\b${escaped}\\b`, 'i');
        if (wordRegex.test(text) || (term.length >= 5 && text.includes(term))) {
          const prev = scores.get(i) || { score: 0, matchedTerms: new Set() };
          prev.score += weight * (term.includes(' ') ? 1.35 : 1);
          prev.matchedTerms.add(term);
          scores.set(i, prev);
          break; // count once per signal per entry
        }
      }
    }
  }

  let bestIndex = -1;
  let bestScore = 0;
  for (const [idx, info] of scores.entries()) {
    if (info.score > bestScore) {
      bestScore = info.score;
      bestIndex = idx;
    }
  }

  if (bestIndex >= 0 && bestScore > 0) {
    return {
      entry: VISUAL_CLUE_MAP[bestIndex],
      score: bestScore,
    };
  }
  return null;
}

/**
 * Real in-browser Visual Search:
 * 1) Runs anti-reveal guardrail on any accompanying text note.
 * 2) Prioritizes explicit user caption hint if provided.
 * 3) Classifies actual image pixels in the browser to recognize watches, phones,
 *    laptops, shoes, jackets, bags, cookware, skincare, etc. — even for generic
 *    filenames like "WhatsApp Image 2026-12-20 at 11.26.26 AM.jpeg".
 * 4) Falls back gracefully to filename clues or popular picks if offline.
 */
export async function runVisualSearch(file, note = '') {
  if (note && checkPromptGuardrails(note)) {
    return {
      text: REFUSAL_MESSAGE,
      products: [],
      isRefusal: true,
    };
  }

  const signals = [];
  const noteTrimmed = (note || '').trim();
  const fileName = (file?.name || '').trim();

  // Check if user explicitly typed a strong hint caption
  if (noteTrimmed) {
    signals.push({ text: noteTrimmed, weight: 2.2 });
  }

  // Real pixel-based visual recognition
  let topPredictions = [];
  let visionSucceeded = false;
  if (file && file.type?.startsWith('image/')) {
    try {
      const [model, loaded] = await Promise.all([loadVisionModel(), loadImageElement(file)]);
      try {
        const preds = await model.classify(loaded.img, 5);
        topPredictions = preds || [];
        visionSucceeded = topPredictions.length > 0;
        for (const p of topPredictions) {
          signals.push({
            text: p.className || '',
            weight: Math.max(0.25, p.probability || 0.25) * 4.5,
          });
        }
      } finally {
        loaded.revoke();
      }
    } catch {
      visionSucceeded = false;
    }
  }

  // Include filename clues (skip generic WhatsApp / IMG / Screenshot words automatically via word match)
  if (fileName) {
    signals.push({ text: fileName.replace(/[_\-.]+/g, ' '), weight: 1.5 });
  }

  const matched = matchSignalsToCatalog(signals);

  if (matched) {
    const products = matched.entry.ids
      .map((id) => PRODUCTS.find((p) => p.id === id))
      .filter(Boolean);
    const detectedTop =
      visionSucceeded && topPredictions[0]?.className
        ? topPredictions[0].className.split(',')[0]
        : null;

    return {
      text: detectedTop
        ? `I recognized "${detectedTop}" in your photo! Here are the closest matching ${matched.entry.label} products available on CartSphere:`
        : `Visual match found for ${matched.entry.label}! Here are the closest available products on CartSphere:`,
      products,
      isRefusal: false,
      matchLabel: matched.entry.label,
    };
  }

  // If vision ran cleanly but the photo is something outside our catalog (e.g. a car, dog, scenery)
  if (visionSucceeded && topPredictions[0]?.className) {
    const cleanLabel = topPredictions[0].className.split(',')[0];
    const fallbackResult = smartSearchProducts(cleanLabel);
    return {
      text: `I spotted "${cleanLabel}" in your photo. We don't carry that exact item right now, so here are popular CartSphere picks you might like (add a short hint like "find a watch" or "suggest shoes" for closer matches):`,
      products: fallbackResult.results.slice(0, 4),
      isRefusal: false,
      matchLabel: fallbackResult.fallbackLabel || 'Closest Picks',
    };
  }

  // Safe offline fallback if the browser could not load visual analysis
  const safePicks = ['fash-4', 'mob-1', 'elec-1', 'fash-1']
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter(Boolean);
  return {
    text: 'I could not automatically detect the object in this photo right now. Here are popular picks — try adding a quick hint (e.g., "watch", "shoes", "phone", or "cookware") with your image for exact matches!',
    products: safePicks,
    isRefusal: false,
    matchLabel: 'Popular Picks',
  };
}
