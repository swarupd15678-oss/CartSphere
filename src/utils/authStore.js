/**
 * Per-account authentication & isolated buyer data storage (localStorage).
 * Each registered email/mobile gets its own credentials record and its own
 * private orders, SuperCoins, wishlist, cart, and AI chat history.
 */

const ACCOUNTS_KEY = 'cartsphere_accounts_v2';
const SESSION_KEY = 'cartsphere_session_v2';
const DATA_PREFIX = 'cartsphere_account_data_v2_';

// Legacy v1 keys for seamless migration of existing session data
const LEGACY_KEYS = {
  user: 'cartsphere_user_v1',
  wishlist: 'cartsphere_wishlist_v1',
  cart: 'cartsphere_cart_v1',
  coins: 'cartsphere_supercoins_v1',
  orders: 'cartsphere_orders_v1',
  useCoins: 'cartsphere_usecoins_v1',
};

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore storage quota errors */
  }
}

export function normalizeAccountId(raw) {
  const clean = (raw || '').trim();
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean);
  if (isEmail) return clean.toLowerCase();
  const digits = clean.replace(/\D/g, '');
  if (/^[6-9]\d{9}$/.test(digits)) return digits;
  return '';
}

export function isValidIdentifier(raw) {
  return Boolean(normalizeAccountId(raw));
}

export function deriveDisplayName(identifier, fallbackName = '') {
  if (fallbackName && fallbackName.trim().length >= 2) {
    return fallbackName.trim();
  }
  const clean = (identifier || '').trim();
  if (clean.includes('@')) {
    return clean
      .split('@')[0]
      .replace(/[._-]+/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());
  }
  return `Shopper ${clean.replace(/\D/g, '').slice(-4)}`;
}

/**
 * Deterministic password digest (uses SHA-256 via Web Crypto when available,
 * with a lightweight fallback hash so auth never breaks in non-secure contexts).
 */
export async function hashPassword(password) {
  const text = `cartsphere::${password}`;
  try {
    if (window.crypto?.subtle) {
      const data = new TextEncoder().encode(text);
      const buf = await window.crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    /* fallback below */
  }
  // Simple non-plain fallback hash
  let h1 = 0xdeadbeef ^ text.length;
  let h2 = 0x41c6ce57 ^ text.length;
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0).toString(16).padStart(8, '0')}`;
}

export function getAccounts() {
  const raw = readJSON(ACCOUNTS_KEY, {});
  return raw && typeof raw === 'object' ? raw : {};
}

function saveAccounts(accounts) {
  writeJSON(ACCOUNTS_KEY, accounts);
}

export function getAccountDataKey(accountId) {
  return `${DATA_PREFIX}${accountId}`;
}

export function roundCoins(value) {
  return Math.round((Number(value) || 0) * 10) / 10;
}

export function formatCoins(value) {
  const rounded = roundCoins(value);
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

export const DEFAULT_GAME_PLAYS = {
  coinFlip: 0,
  luckyBox: 0,
  quickMath: 0,
};

export function getDefaultBuyerData() {
  return {
    wishlistIds: [],
    cartEntries: [],
    superCoins: 50,
    orders: [],
    useCoins: false,
    aiMessages: [],
    gamePlays: { ...DEFAULT_GAME_PLAYS },
  };
}

function normalizeGamePlays(raw) {
  return {
    coinFlip: Math.min(5, Math.max(0, Number(raw?.coinFlip) || 0)),
    luckyBox: Math.min(5, Math.max(0, Number(raw?.luckyBox) || 0)),
    quickMath: Math.min(5, Math.max(0, Number(raw?.quickMath) || 0)),
  };
}

export function loadBuyerData(accountId) {
  if (!accountId) return getDefaultBuyerData();
  const saved = readJSON(getAccountDataKey(accountId), null);
  if (!saved || typeof saved !== 'object') {
    return getDefaultBuyerData();
  }
  return {
    wishlistIds: Array.isArray(saved.wishlistIds) ? saved.wishlistIds : [],
    cartEntries: Array.isArray(saved.cartEntries) ? saved.cartEntries : [],
    superCoins: typeof saved.superCoins === 'number' ? roundCoins(saved.superCoins) : 50,
    orders: Array.isArray(saved.orders) ? saved.orders : [],
    useCoins: Boolean(saved.useCoins),
    aiMessages: Array.isArray(saved.aiMessages) ? saved.aiMessages : [],
    gamePlays: normalizeGamePlays(saved.gamePlays),
  };
}

export function saveBuyerData(accountId, data) {
  if (!accountId) return;
  writeJSON(getAccountDataKey(accountId), {
    wishlistIds: Array.isArray(data.wishlistIds) ? data.wishlistIds : [],
    cartEntries: Array.isArray(data.cartEntries) ? data.cartEntries : [],
    superCoins: typeof data.superCoins === 'number' ? roundCoins(data.superCoins) : 50,
    orders: Array.isArray(data.orders) ? data.orders : [],
    useCoins: Boolean(data.useCoins),
    aiMessages: Array.isArray(data.aiMessages) ? data.aiMessages : [],
    gamePlays: normalizeGamePlays(data.gamePlays),
  });
}

export function getActiveSessionUser() {
  migrateLegacyIfNeeded();
  const sessionId = readJSON(SESSION_KEY, null);
  if (!sessionId) return null;
  const accounts = getAccounts();
  const account = accounts[sessionId];
  if (!account) return null;
  return {
    id: account.id,
    name: account.name,
    identifier: account.identifier,
    joinedAt: account.joinedAt,
  };
}

export function clearActiveSession() {
  try {
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(LEGACY_KEYS.user);
  } catch {
    /* ignore */
  }
}

/**
 * One-time safe migration from legacy single-user v1 keys so the current buyer's
 * existing orders, SuperCoins, wishlist, and cart are preserved under their email.
 */
export function migrateLegacyIfNeeded() {
  const legacyUser = readJSON(LEGACY_KEYS.user, null);
  if (!legacyUser?.identifier) return;

  const accountId = normalizeAccountId(legacyUser.identifier);
  if (!accountId) return;

  const accounts = getAccounts();
  if (!accounts[accountId]) {
    accounts[accountId] = {
      id: accountId,
      name: deriveDisplayName(legacyUser.identifier, legacyUser.name),
      identifier: legacyUser.identifier.trim(),
      passwordHash: null, // legacy account created before password verification existed
      joinedAt: legacyUser.joinedAt || new Date().toISOString(),
    };
    saveAccounts(accounts);
  }

  // Only migrate buyer data if no v2 data exists for this account yet
  if (!readJSON(getAccountDataKey(accountId), null)) {
    const legacyCoins = readJSON(LEGACY_KEYS.coins, null);
    saveBuyerData(accountId, {
      wishlistIds: readJSON(LEGACY_KEYS.wishlist, []),
      cartEntries: readJSON(LEGACY_KEYS.cart, []),
      superCoins: typeof legacyCoins === 'number' ? legacyCoins : 50,
      orders: readJSON(LEGACY_KEYS.orders, []),
      useCoins: readJSON(LEGACY_KEYS.useCoins, false),
      aiMessages: [],
    });
  }

  // Keep the migrated user logged in on their current session
  if (!readJSON(SESSION_KEY, null)) {
    writeJSON(SESSION_KEY, accountId);
  }

  // Remove legacy user pointer after migration so logout works cleanly
  try {
    localStorage.removeItem(LEGACY_KEYS.user);
  } catch {
    /* ignore */
  }
}

/**
 * Registers a brand-new account. Fails if the email/mobile already exists.
 * Initializes isolated buyer state with 50 welcome SuperCoins and 0 orders.
 */
export async function registerAccount({ name, identifier, password }) {
  migrateLegacyIfNeeded();
  const accountId = normalizeAccountId(identifier);
  if (!accountId) {
    return {
      ok: false,
      code: 'INVALID_IDENTIFIER',
      message: 'Please enter a valid email address or 10-digit mobile number.',
    };
  }
  if (!name || name.trim().length < 2) {
    return {
      ok: false,
      code: 'INVALID_NAME',
      message: 'Please enter your full name (at least 2 characters).',
    };
  }
  if (!password || password.length < 6) {
    return {
      ok: false,
      code: 'WEAK_PASSWORD',
      message: 'Password must be at least 6 characters long.',
    };
  }

  const accounts = getAccounts();
  if (accounts[accountId]) {
    return {
      ok: false,
      code: 'ACCOUNT_EXISTS',
      message:
        'This email/mobile is already registered on CartSphere. Please switch to Login with your password to restore your saved orders and SuperCoins.',
    };
  }

  const passwordHash = await hashPassword(password);
  const newAccount = {
    id: accountId,
    name: name.trim(),
    identifier: identifier.trim(),
    passwordHash,
    joinedAt: new Date().toISOString(),
  };

  accounts[accountId] = newAccount;
  saveAccounts(accounts);
  saveBuyerData(accountId, getDefaultBuyerData());
  writeJSON(SESSION_KEY, accountId);

  return {
    ok: true,
    user: {
      id: newAccount.id,
      name: newAccount.name,
      identifier: newAccount.identifier,
      joinedAt: newAccount.joinedAt,
    },
    data: getDefaultBuyerData(),
    isNewAccount: true,
  };
}

/**
 * Logs in an existing registered account.
 * - Rejects unregistered emails/mobiles with code ACCOUNT_NOT_FOUND (prompts Sign Up).
 * - Rejects wrong passwords with code WRONG_PASSWORD.
 * - Restores the EXACT previously saved buyer data (orders, SuperCoins, wishlist, cart, AI chat).
 */
export async function loginAccount({ identifier, password }) {
  migrateLegacyIfNeeded();
  const accountId = normalizeAccountId(identifier);
  if (!accountId) {
    return {
      ok: false,
      code: 'INVALID_IDENTIFIER',
      message: 'Please enter a valid email address or 10-digit mobile number.',
    };
  }
  if (!password || password.length < 6) {
    return {
      ok: false,
      code: 'WEAK_PASSWORD',
      message: 'Password must be at least 6 characters long.',
    };
  }

  const accounts = getAccounts();
  const account = accounts[accountId];
  if (!account) {
    return {
      ok: false,
      code: 'ACCOUNT_NOT_FOUND',
      message:
        'No CartSphere account found for this email/mobile. Please Sign Up to create your new account!',
    };
  }

  const candidateHash = await hashPassword(password);

  // If this account was migrated from legacy v1 (no password stored yet),
  // bind this password to the account while keeping all previous orders & SuperCoins intact.
  if (account.passwordHash === null) {
    account.passwordHash = candidateHash;
    accounts[accountId] = account;
    saveAccounts(accounts);
  } else if (account.passwordHash !== candidateHash) {
    return {
      ok: false,
      code: 'WRONG_PASSWORD',
      message: 'Incorrect password for this account. Please enter the same password you used during Sign Up.',
    };
  }

  writeJSON(SESSION_KEY, accountId);
  const existingData = loadBuyerData(accountId);

  return {
    ok: true,
    user: {
      id: account.id,
      name: account.name,
      identifier: account.identifier,
      joinedAt: account.joinedAt,
    },
    data: existingData,
    isNewAccount: false,
  };
}
