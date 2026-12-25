import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Sparkles,
  Award,
  AlertCircle,
  CheckCircle2,
  Coins,
  X,
  RotateCcw,
} from 'lucide-react';
import { PRODUCTS, formatINR } from './data/products';
import { smartSearchProducts } from './utils/searchFallback';
import {
  getActiveSessionUser,
  clearActiveSession,
  loadBuyerData,
  saveBuyerData,
  getDefaultBuyerData,
  DEFAULT_GAME_PLAYS,
  roundCoins,
  formatCoins,
} from './utils/authStore';
import { getPlusStatus } from './utils/plusMembership';
import LoginGate from './components/LoginGate';
import Header from './components/Header';
import CategoryStrip from './components/CategoryStrip';
import HeroCarousel from './components/HeroCarousel';
import DealsOfTheDay from './components/DealsOfTheDay';
import BentoPromoGrid from './components/BentoPromoGrid';
import ProductCard from './components/ProductCard';
import ProductQuickView from './components/ProductQuickView';
import WishlistDrawer from './components/WishlistDrawer';
import CartDrawer from './components/CartDrawer';
import OrdersDrawer from './components/OrdersDrawer';
import SuperCoinsDrawer from './components/SuperCoinsDrawer';
import ExplorePlusDrawer from './components/ExplorePlusDrawer';
import AIAssistant from './components/AIAssistant';
import Footer from './components/Footer';

export default function App() {
  const [initialAuth] = useState(() => {
    const activeUser = getActiveSessionUser();
    const buyerData = activeUser ? loadBuyerData(activeUser.id) : getDefaultBuyerData();
    return { activeUser, buyerData };
  });

  const [user, setUser] = useState(initialAuth.activeUser);
  const [wishlistIds, setWishlistIds] = useState(initialAuth.buyerData.wishlistIds);
  const [cartEntries, setCartEntries] = useState(initialAuth.buyerData.cartEntries);
  const [superCoins, setSuperCoins] = useState(initialAuth.buyerData.superCoins);
  const [orders, setOrders] = useState(initialAuth.buyerData.orders);
  const [useCoins, setUseCoins] = useState(initialAuth.buyerData.useCoins);
  const [aiMessages, setAiMessages] = useState(initialAuth.buyerData.aiMessages);
  const [gamePlays, setGamePlays] = useState(
    initialAuth.buyerData.gamePlays || { ...DEFAULT_GAME_PLAYS }
  );

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [superCoinsOpen, setSuperCoinsOpen] = useState(false);
  const [plusOpen, setPlusOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [toast, setToast] = useState(null);

  // Persist all buyer state strictly under the logged-in account ID
  useEffect(() => {
    if (!user?.id) return;
    saveBuyerData(user.id, {
      wishlistIds,
      cartEntries,
      superCoins,
      orders,
      useCoins,
      aiMessages,
      gamePlays,
    });
  }, [user, wishlistIds, cartEntries, superCoins, orders, useCoins, aiMessages, gamePlays]);

  const handleAiMessagesChange = useCallback((nextMessages) => {
    setAiMessages(nextMessages);
  }, []);

  const showToast = (message, subtext = '', variant = 'success') => {
    const id = Date.now();
    setToast({ id, message, subtext, variant });
    setTimeout(() => {
      setToast((current) => (current && current.id === id ? null : current));
    }, 3800);
  };

  // Auth handlers
  const handleAuthSuccess = (authUser, buyerData, isNewAccount) => {
    const safeData = buyerData || getDefaultBuyerData();
    setUser(authUser);
    setWishlistIds(safeData.wishlistIds);
    setCartEntries(safeData.cartEntries);
    setSuperCoins(safeData.superCoins);
    setOrders(safeData.orders);
    setUseCoins(safeData.useCoins);
    setAiMessages(safeData.aiMessages);
    setGamePlays(safeData.gamePlays || { ...DEFAULT_GAME_PLAYS });

    const activeSavedOrders = safeData.orders.filter((o) => o.status !== 'cancelled').length;
    showToast(
      isNewAccount
        ? `Account created! Welcome, ${authUser.name}`
        : `Welcome back, ${authUser.name}!`,
      isNewAccount
        ? 'You received 50 welcome SuperCoins to start shopping.'
        : `Restored ${activeSavedOrders} active order${activeSavedOrders === 1 ? '' : 's'} & ${formatCoins(safeData.superCoins)} SuperCoins.`,
      'success'
    );
  };

  const handleLogout = () => {
    // Save latest snapshot before clearing session so nothing is ever lost
    if (user?.id) {
      saveBuyerData(user.id, {
        wishlistIds,
        cartEntries,
        superCoins,
        orders,
        useCoins,
        aiMessages,
        gamePlays,
      });
    }
    clearActiveSession();
    setUser(null);
    setWishlistIds([]);
    setCartEntries([]);
    setSuperCoins(50);
    setOrders([]);
    setUseCoins(false);
    setAiMessages([]);
    setGamePlays({ ...DEFAULT_GAME_PLAYS });
    setWishlistOpen(false);
    setCartOpen(false);
    setOrdersOpen(false);
    setSuperCoinsOpen(false);
    setPlusOpen(false);
    setAiOpen(false);
    setQuickViewProduct(null);
    setSearchQuery('');
    setSelectedCategory('all');
  };

  // Hydrate cart & wishlist from product IDs
  const wishlistProducts = useMemo(
    () => wishlistIds.map((id) => PRODUCTS.find((p) => p.id === id)).filter(Boolean),
    [wishlistIds]
  );

  const hydratedCart = useMemo(
    () =>
      cartEntries
        .map((entry) => {
          const product = PRODUCTS.find((p) => p.id === entry.id);
          return product ? { product, qty: entry.qty } : null;
        })
        .filter(Boolean),
    [cartEntries]
  );

  const cartCount = useMemo(
    () => hydratedCart.reduce((sum, entry) => sum + entry.qty, 0),
    [hydratedCart]
  );

  // Deals & Best Sellers
  const dealProducts = useMemo(() => PRODUCTS.filter((p) => p.isDealOfDay), []);
  const bestSellerProducts = useMemo(() => PRODUCTS.filter((p) => p.isBestSeller), []);

  // Smart search + fallback dictionary
  const searchResult = useMemo(
    () => smartSearchProducts(searchQuery, selectedCategory),
    [searchQuery, selectedCategory]
  );

  // Wishlist actions
  const handleToggleWishlist = (product) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(product.id);
      if (exists) {
        showToast('Removed from Wishlist', product.name, 'info');
        return prev.filter((id) => id !== product.id);
      }
      showToast('Saved to Wishlist', product.name, 'success');
      return [product.id, ...prev];
    });
  };

  // Cart actions
  const handleAddToCart = (product) => {
    setCartEntries((prev) => {
      const existing = prev.find((e) => e.id === product.id);
      if (existing) {
        return prev.map((e) => (e.id === product.id ? { ...e, qty: e.qty + 1 } : e));
      }
      return [...prev, { id: product.id, qty: 1 }];
    });
    showToast('Added to Cart', `${product.name} — ${formatINR(product.price)}`, 'success');
  };

  const handleMoveWishlistToCart = (product) => {
    handleAddToCart(product);
    setWishlistIds((prev) => prev.filter((id) => id !== product.id));
  };

  const handleUpdateCartQty = (productId, nextQty) => {
    if (nextQty <= 0) {
      setCartEntries((prev) => prev.filter((e) => e.id !== productId));
      return;
    }
    setCartEntries((prev) =>
      prev.map((e) => (e.id === productId ? { ...e, qty: nextQty } : e))
    );
  };

  const handleRemoveCartItem = (productId) => {
    setCartEntries((prev) => prev.filter((e) => e.id !== productId));
  };

  // CartSphere Plus membership tier (strictly counts NON-CANCELLED purchased products)
  const plusStatus = useMemo(() => getPlusStatus(orders), [orders]);

  // Checkout from Cart Drawer
  const handleCheckout = ({ coinDiscount, payableTotal, earnedCoins, bonusCoins = 0 }) => {
    const orderRecord = {
      id: `CS-${Date.now().toString().slice(-6)}`,
      status: 'placed',
      items: hydratedCart.map((i) => ({
        id: i.product.id,
        name: i.product.name,
        qty: i.qty,
        price: i.product.price,
        image: i.product.image,
      })),
      payableTotal,
      coinDiscount,
      earnedCoins,
      bonusCoins,
      createdAt: new Date().toISOString(),
    };

    setOrders((prev) => [orderRecord, ...prev]);
    setSuperCoins((prev) => roundCoins(Math.max(0, prev - coinDiscount) + earnedCoins));
    setCartEntries([]);
    setUseCoins(false);
    setCartOpen(false);

    showToast(
      `Order Placed! Earned +${earnedCoins} SuperCoins`,
      `Order #${orderRecord.id} • Paid ${formatINR(payableTotal)}${
        bonusCoins > 0 ? ` • +${bonusCoins} ${plusStatus.shortName} bonus` : ''
      }${coinDiscount > 0 ? ` • Saved ${formatINR(coinDiscount)}` : ''}`,
      'coins'
    );
  };

  // Instant Order Now (from AI Agent or Quick View)
  const handleOrderNow = (product) => {
    const subtotal = product.price;
    const maxUsable = Math.min(Math.floor(superCoins), Math.floor(subtotal * 0.05));
    const coinDiscount = useCoins ? maxUsable : 0;
    const deliveryFee = subtotal >= 499 || plusStatus.freeDelivery ? 0 : 49;
    const payableTotal = Math.max(0, subtotal - coinDiscount + deliveryFee);
    const baseEarned = Math.min(100, Math.max(1, Math.round(payableTotal * 0.02)));
    const bonusCoins = plusStatus.extraSuperCoins || 0;
    const earnedCoins = baseEarned + bonusCoins;

    const orderRecord = {
      id: `CS-${Date.now().toString().slice(-6)}`,
      status: 'placed',
      items: [
        {
          id: product.id,
          name: product.name,
          qty: 1,
          price: product.price,
          image: product.image,
        },
      ],
      payableTotal,
      coinDiscount,
      earnedCoins,
      bonusCoins,
      createdAt: new Date().toISOString(),
    };

    setOrders((prev) => [orderRecord, ...prev]);
    setSuperCoins((prev) => roundCoins(Math.max(0, prev - coinDiscount) + earnedCoins));
    setQuickViewProduct(null);

    showToast(
      `Order Confirmed! +${earnedCoins} SuperCoins`,
      `#${orderRecord.id} • ${product.brand} • ${formatINR(payableTotal)}${
        bonusCoins > 0 ? ` (incl. +${bonusCoins} Plus bonus)` : ''
      }`,
      'coins'
    );

    return { orderId: orderRecord.id, payableTotal, coinDiscount, earnedCoins, bonusCoins };
  };

  // Record a SuperCoins mini-game round (max 5 plays per game, +0.5 SuperCoin on win)
  const handleRecordGameResult = (gameId, won, gameTitle) => {
    const used = Number(gamePlays?.[gameId]) || 0;
    if (used >= 5) return;

    const nextUsed = used + 1;
    setGamePlays((prev) => ({
      ...prev,
      [gameId]: nextUsed,
    }));

    if (won) {
      setSuperCoins((prev) => roundCoins(prev + 0.5));
      showToast(
        'You Won +0.5 SuperCoin!',
        `${gameTitle} • ${5 - nextUsed} of 5 plays left`,
        'coins'
      );
    } else {
      showToast(
        'Round Completed',
        `${gameTitle} • Better luck next round! (${5 - nextUsed} left)`,
        'info'
      );
    }
  };

  // Cancel Order: return half of used SuperCoins & reverse earned coins from that order
  const handleCancelOrder = (orderId) => {
    const target = orders.find((o) => o.id === orderId);
    if (!target || target.status === 'cancelled') return;

    const usedCoins = Math.max(0, Number(target.coinDiscount) || 0);
    const earnedCoins = Math.max(0, Number(target.earnedCoins) || 0);
    const refundedCoins = Math.floor(usedCoins / 2);

    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: 'cancelled',
              refundedCoins,
              cancelledAt: new Date().toISOString(),
            }
          : o
      )
    );

    setSuperCoins((prev) => roundCoins(Math.max(0, prev - earnedCoins + refundedCoins)));

    if (usedCoins > 0) {
      showToast(
        `Order #${orderId} Cancelled`,
        `+${refundedCoins} SuperCoins returned (50% of ${usedCoins} used)${
          earnedCoins > 0 ? ` • −${earnedCoins} earned reversed` : ''
        }`,
        'coins'
      );
    } else {
      showToast(
        `Order #${orderId} Cancelled`,
        earnedCoins > 0
          ? `−${earnedCoins} earned SuperCoins reversed`
          : 'Your order has been cancelled.',
        'info'
      );
    }
  };

  const activeOrdersCount = useMemo(
    () => orders.filter((o) => o.status !== 'cancelled').length,
    [orders]
  );

  const handleSelectCategory = (catId) => {
    setSelectedCategory(catId);
    const catalogEl = document.getElementById('catalog-section');
    if (catalogEl && (catId !== 'all' || searchQuery)) {
      catalogEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleResetHome = () => {
    setSelectedCategory('all');
    setSearchQuery('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchSubmit = () => {
    const catalogEl = document.getElementById('catalog-section');
    if (catalogEl) catalogEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // 1. Login / Authentication Gate (First Screen)
  if (!user) {
    return <LoginGate onAuthSuccess={handleAuthSuccess} />;
  }

  const isFiltering = Boolean(searchQuery.trim()) || selectedCategory !== 'all';

  return (
    <div className="min-h-screen flex flex-col bg-[#F1F3F6] text-slate-900">
      <Header
        user={user}
        onLogout={handleLogout}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={handleSearchSubmit}
        onClearSearch={() => setSearchQuery('')}
        wishlistCount={wishlistIds.length}
        cartCount={cartCount}
        superCoins={superCoins}
        ordersCount={activeOrdersCount}
        plusStatus={plusStatus}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenCart={() => setCartOpen(true)}
        onOpenOrders={() => setOrdersOpen(true)}
        onOpenSuperCoins={() => setSuperCoinsOpen(true)}
        onOpenPlus={() => setPlusOpen(true)}
        onOpenAI={() => setAiOpen(true)}
        onResetHome={handleResetHome}
      />

      <CategoryStrip
        selectedCategory={selectedCategory}
        onSelectCategory={handleSelectCategory}
      />

      <main className="flex-1">
        {/* Homepage storefront sections when not actively searching */}
        {!isFiltering && (
          <>
            <HeroCarousel onSelectCategory={handleSelectCategory} />
            <DealsOfTheDay
              products={dealProducts}
              wishlistIds={wishlistIds}
              onToggleWishlist={handleToggleWishlist}
              onAddToCart={handleAddToCart}
              onQuickView={setQuickViewProduct}
            />
            <BentoPromoGrid onSelectCategory={handleSelectCategory} />
          </>
        )}

        {/* Catalog / Search Results / Best Sellers Section */}
        <section id="catalog-section" className="max-w-7xl mx-auto px-3 sm:px-6 mt-6 scroll-mt-24">
          {/* Smart Fallback Banner when searched item is unavailable */}
          {searchResult.isFallback && (
            <div
              role="status"
              className="mb-4 rounded-xl bg-amber-50 border border-amber-300 px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-sm"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-[#172337]">
                    {searchResult.fallbackMessage}
                  </p>
                  <p className="text-xs text-amber-900/80 mt-0.5">
                    Category highlight: <strong>{searchResult.fallbackLabel}</strong>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                }}
                className="px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-xs font-bold text-[#172337] hover:bg-amber-100 flex items-center gap-1 transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Clear Search
              </button>
            </div>
          )}

          {/* Main Grid Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#2874F0] flex items-center justify-center shrink-0">
                  {isFiltering ? (
                    <Sparkles className="w-5 h-5" />
                  ) : (
                    <Award className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#172337]">
                    {searchQuery.trim()
                      ? searchResult.isFallback
                        ? searchResult.fallbackLabel
                        : `Results for "${searchQuery.trim()}"`
                      : selectedCategory !== 'all'
                        ? `${selectedCategory}`
                        : 'Best Sellers & Full Catalog'}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Showing {searchResult.results.length} product
                    {searchResult.results.length === 1 ? '' : 's'}
                    {!isFiltering ? ` • ${bestSellerProducts.length} top bestsellers featured` : ''}
                  </p>
                </div>
              </div>

              {isFiltering ? (
                <button
                  type="button"
                  onClick={handleResetHome}
                  className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#172337] text-xs font-bold flex items-center gap-1.5 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Show All Deals
                </button>
              ) : (
                <div className="flex items-center gap-2 text-xs">
                  <span className="hidden sm:inline text-slate-500">Try searching:</span>
                  {['gas cylinder', 'phone', 'cooking', 'laptop'].map((sample) => (
                    <button
                      key={sample}
                      type="button"
                      onClick={() => {
                        setSearchQuery(sample);
                        handleSearchSubmit();
                      }}
                      className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-blue-50 hover:text-[#2874F0] text-slate-600 font-medium transition"
                    >
                      {sample}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {searchResult.results.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isWishlisted={wishlistIds.includes(product.id)}
                  onToggleWishlist={handleToggleWishlist}
                  onAddToCart={handleAddToCart}
                  onQuickView={setQuickViewProduct}
                />
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer
        onSelectCategory={handleSelectCategory}
        onOpenPlus={() => setPlusOpen(true)}
      />

      {/* Product Quick View Modal */}
      <ProductQuickView
        product={quickViewProduct}
        isWishlisted={quickViewProduct ? wishlistIds.includes(quickViewProduct.id) : false}
        onClose={() => setQuickViewProduct(null)}
        onToggleWishlist={handleToggleWishlist}
        onAddToCart={handleAddToCart}
        onOrderNow={handleOrderNow}
        onSelectProduct={setQuickViewProduct}
      />

      {/* Wishlist Drawer */}
      <WishlistDrawer
        isOpen={wishlistOpen}
        onClose={() => setWishlistOpen(false)}
        items={wishlistProducts}
        onRemove={(id) => setWishlistIds((prev) => prev.filter((item) => item !== id))}
        onMoveToCart={handleMoveWishlistToCart}
        onQuickView={setQuickViewProduct}
      />

      {/* Orders Drawer with Cancel & Half SuperCoins Refund */}
      <OrdersDrawer
        isOpen={ordersOpen}
        onClose={() => setOrdersOpen(false)}
        orders={orders}
        onCancelOrder={handleCancelOrder}
        onQuickView={setQuickViewProduct}
      />

      {/* SuperCoins Hub with Mini-Games (5 plays each, +0.5 Coin per win) */}
      <SuperCoinsDrawer
        isOpen={superCoinsOpen}
        onClose={() => setSuperCoinsOpen(false)}
        superCoins={superCoins}
        gamePlays={gamePlays}
        onRecordGameResult={handleRecordGameResult}
        onOpenCart={() => setCartOpen(true)}
      />

      {/* Explore Plus Membership Tiers & Perks Drawer */}
      <ExplorePlusDrawer
        isOpen={plusOpen}
        onClose={() => setPlusOpen(false)}
        plusStatus={plusStatus}
        orders={orders}
      />

      {/* Cart Drawer with SuperCoins & Frequently Bought Together */}
      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        items={hydratedCart}
        superCoins={superCoins}
        useCoins={useCoins}
        plusStatus={plusStatus}
        onToggleUseCoins={() => setUseCoins((u) => !u)}
        onUpdateQty={handleUpdateCartQty}
        onRemove={handleRemoveCartItem}
        onAddToCart={handleAddToCart}
        onCheckout={handleCheckout}
        onOpenSuperCoins={() => setSuperCoinsOpen(true)}
      />

      {/* Floating AI Shopping Assistant (keyed by user so each account has private chat) */}
      <AIAssistant
        key={user.id}
        isOpen={aiOpen}
        onToggle={() => setAiOpen((o) => !o)}
        onClose={() => setAiOpen(false)}
        user={user}
        superCoins={superCoins}
        useCoins={useCoins}
        cartCount={cartCount}
        wishlistIds={wishlistIds}
        initialMessages={aiMessages}
        onMessagesChange={handleAiMessagesChange}
        onAddToCart={handleAddToCart}
        onToggleWishlist={handleToggleWishlist}
        onOrderNow={handleOrderNow}
      />

      {/* Live Toast Confirmation */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 left-4 sm:left-6 z-[60] max-w-sm rounded-xl shadow-xl px-4 py-3 flex items-start gap-3 border animate-toast-in ${
            toast.variant === 'coins'
              ? 'bg-[#172337] text-white border-[#FFC200]/60'
              : toast.variant === 'info'
                ? 'bg-slate-800 text-white border-slate-700'
                : 'bg-white text-[#172337] border-emerald-200'
          }`}
        >
          {toast.variant === 'coins' ? (
            <Coins className="w-5 h-5 text-[#FFC200] shrink-0 mt-0.5" />
          ) : (
            <CheckCircle2
              className={`w-5 h-5 shrink-0 mt-0.5 ${
                toast.variant === 'info' ? 'text-blue-300' : 'text-[#388E3C]'
              }`}
            />
          )}
          <div className="min-w-0 flex-1">
            <p className="text-xs font-extrabold leading-snug">{toast.message}</p>
            {toast.subtext && (
              <p
                className={`text-[11px] mt-0.5 line-clamp-2 ${
                  toast.variant === 'success' ? 'text-slate-500' : 'text-slate-300'
                }`}
              >
                {toast.subtext}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="opacity-60 hover:opacity-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
