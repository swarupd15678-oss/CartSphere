import React, { useState, useRef, useEffect } from 'react';
import {
  ShoppingBag,
  Search,
  Heart,
  ShoppingCart,
  Coins,
  User,
  LogOut,
  ChevronDown,
  X,
  Package,
  Sparkles,
  Gamepad2,
  Crown,
} from 'lucide-react';
import { formatCoins } from '../utils/authStore';

export default function Header({
  user,
  onLogout,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onClearSearch,
  wishlistCount,
  cartCount,
  superCoins,
  ordersCount,
  plusStatus,
  onOpenWishlist,
  onOpenCart,
  onOpenOrders,
  onOpenSuperCoins,
  onOpenPlus,
  onOpenAI,
  onResetHome,
}) {
  const [profileOpen, setProfileOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearchSubmit?.();
  };

  return (
    <header className="sticky top-0 z-40 bg-[#2874F0] text-white shadow-header">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center gap-3 sm:gap-5">
        {/* Brand + Clickable Explore Plus */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onResetHome}
            className="w-9 h-9 rounded-lg bg-white text-[#2874F0] flex items-center justify-center shadow-sm hover:scale-105 transition shrink-0"
            aria-label="CartSphere Home"
          >
            <ShoppingBag className="w-5 h-5" />
          </button>
          <div className="text-left leading-none hidden sm:block">
            <button
              type="button"
              onClick={onResetHome}
              className="font-display text-lg sm:text-xl font-extrabold tracking-tight block focus:outline-none"
            >
              Cart<span className="text-[#FFC200]">Sphere</span>
            </button>
            <button
              type="button"
              onClick={onOpenPlus}
              title="View CartSphere Plus tiers & benefits"
              className="mt-0.5 text-[10px] italic text-blue-100 hover:text-white font-medium inline-flex items-center gap-1 hover:underline focus:outline-none"
            >
              Explore{' '}
              <span className="text-[#FFC200] font-bold">
                {plusStatus?.currentTier ? `${plusStatus.shortName} Plus` : 'Plus'}
              </span>
              <Crown className="w-2.5 h-2.5 text-[#FFC200]" />
            </button>
          </div>
        </div>

        {/* Live Search Bar */}
        <form onSubmit={handleSubmit} className="flex-1 max-w-2xl relative">
          <Search className="w-4 h-4 text-[#2874F0] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder='Search phones, laptops, cooking, or try "gas cylinder"...'
            aria-label="Search products"
            className="w-full pl-10 pr-9 py-2.5 rounded-lg bg-white text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFC200] shadow-inner transition"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={onClearSearch}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 rounded-full"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </form>

        {/* Right Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* SuperCoins Live Badge */}
          <button
            type="button"
            onClick={onOpenSuperCoins}
            title="Open SuperCoins Hub & play mini-games to earn +0.5 coin per win"
            className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 transition text-xs font-semibold border border-white/20"
          >
            <Coins className="w-4 h-4 text-[#FFC200]" />
            <span>{formatCoins(superCoins)}</span>
            <span className="hidden lg:inline text-blue-100 font-medium">Coins</span>
          </button>

          {/* AI Assistant Quick Button */}
          <button
            type="button"
            onClick={onOpenAI}
            className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#FFC200] hover:bg-[#E6AE00] text-[#172337] text-xs font-bold transition shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5" />
            AI Shopper
          </button>

          {/* Wishlist */}
          <button
            type="button"
            onClick={onOpenWishlist}
            aria-label={`Open wishlist (${wishlistCount} items)`}
            className="relative flex items-center gap-1.5 px-2 sm:px-2.5 py-2 rounded-lg hover:bg-white/15 transition text-sm font-medium"
          >
            <Heart className="w-5 h-5" />
            <span className="hidden xl:inline text-xs font-semibold">Wishlist</span>
            {wishlistCount > 0 && (
              <span className="absolute top-0.5 right-0.5 sm:top-0.5 sm:right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#FFC200] text-[#172337] text-[10px] font-extrabold flex items-center justify-center shadow">
                {wishlistCount}
              </span>
            )}
          </button>

          {/* Cart */}
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open cart (${cartCount} items)`}
            className="relative flex items-center gap-1.5 px-2 sm:px-2.5 py-2 rounded-lg hover:bg-white/15 transition text-sm font-medium"
          >
            <ShoppingCart className="w-5 h-5" />
            <span className="hidden xl:inline text-xs font-semibold">Cart</span>
            {cartCount > 0 && (
              <span className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#FB641B] text-white text-[10px] font-extrabold flex items-center justify-center shadow">
                {cartCount}
              </span>
            )}
          </button>

          {/* Profile Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setProfileOpen((o) => !o)}
              className="flex items-center gap-1.5 pl-2 pr-1.5 sm:px-3 py-1.5 rounded-lg bg-white text-[#2874F0] hover:bg-blue-50 font-semibold text-xs sm:text-sm transition shadow-sm"
              aria-expanded={profileOpen}
            >
              <User className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline max-w-[96px] truncate">{user?.name || 'Buyer'}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${profileOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-60 rounded-xl bg-white text-slate-800 shadow-xl border border-slate-200 overflow-hidden z-50 animate-fade-in">
                <div className="px-4 py-3 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-slate-100">
                  <p className="font-display font-bold text-sm text-[#172337] truncate">
                    {user?.name}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">{user?.identifier}</p>
                </div>

                <div className="py-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onOpenPlus();
                    }}
                    className="w-full px-4 py-2 flex items-center justify-between text-xs text-slate-700 hover:bg-slate-50 transition"
                  >
                    <span className="flex items-center gap-2 font-medium">
                      <Crown className="w-4 h-4 text-[#FFC200] fill-[#FFC200]/40" />
                      Explore Plus
                    </span>
                    <span className="font-bold text-[#172337] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full text-[10px]">
                      {plusStatus?.shortName || 'Standard'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onOpenSuperCoins();
                    }}
                    className="w-full px-4 py-2 flex items-center justify-between text-xs text-slate-700 hover:bg-slate-50 transition"
                  >
                    <span className="flex items-center gap-2 font-medium">
                      <Coins className="w-4 h-4 text-amber-500" />
                      SuperCoins &amp; Games
                    </span>
                    <span className="font-bold text-[#172337] bg-amber-100 px-2 py-0.5 rounded-full">
                      {formatCoins(superCoins)}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onOpenOrders();
                    }}
                    className="w-full px-4 py-2 flex items-center justify-between text-xs text-slate-700 hover:bg-slate-50 transition"
                  >
                    <span className="flex items-center gap-2 font-medium">
                      <Package className="w-4 h-4 text-[#2874F0]" />
                      Orders Placed
                    </span>
                    <span className="font-bold text-[#2874F0] bg-blue-50 px-2 py-0.5 rounded-full">
                      {ordersCount}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onOpenWishlist();
                    }}
                    className="w-full px-4 py-2 flex items-center justify-between text-xs text-slate-700 hover:bg-slate-50 transition"
                  >
                    <span className="flex items-center gap-2 font-medium">
                      <Heart className="w-4 h-4 text-rose-500" />
                      My Wishlist
                    </span>
                    <span className="font-semibold text-slate-500">{wishlistCount}</span>
                  </button>

                  <div className="my-1 border-t border-slate-100" />

                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onLogout();
                    }}
                    className="w-full px-4 py-2.5 flex items-center gap-2 text-xs font-bold text-red-600 hover:bg-red-50 transition"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile SuperCoins + Explore Plus Strip */}
      <div className="md:hidden bg-[#1B5BC7] px-3 py-1.5 flex items-center justify-between text-[11px] font-medium gap-2">
        <button
          type="button"
          onClick={onOpenSuperCoins}
          className="flex items-center gap-1.5 text-left"
        >
          <Coins className="w-3.5 h-3.5 text-[#FFC200]" />
          <strong className="text-white">{formatCoins(superCoins)}</strong> Coins
          <span className="inline-flex items-center gap-0.5 text-[#FFC200] font-bold">
            <Gamepad2 className="w-3 h-3" /> Play
          </span>
        </button>
        <button
          type="button"
          onClick={onOpenPlus}
          className="flex items-center gap-1 text-blue-100 hover:text-white font-semibold"
        >
          <Crown className="w-3 h-3 text-[#FFC200]" />
          Explore Plus
        </button>
        <button
          type="button"
          onClick={onOpenAI}
          className="flex items-center gap-1 text-[#FFC200] font-bold"
        >
          <Sparkles className="w-3 h-3" />
          AI
        </button>
      </div>
    </header>
  );
}
