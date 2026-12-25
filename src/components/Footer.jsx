import React from 'react';
import { ShoppingBag, ShieldCheck, Truck, RotateCcw, Coins } from 'lucide-react';

export default function Footer({ onSelectCategory, onOpenPlus }) {
  return (
    <footer className="bg-[#172337] text-slate-300 mt-12">
      {/* Trust Bar */}
      <div className="border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="flex items-center gap-3">
            <Truck className="w-6 h-6 text-[#FFC200] shrink-0" />
            <div>
              <p className="text-xs font-bold text-white">Fast Pan-India Delivery</p>
              <p className="text-[11px] text-slate-400">Free shipping on orders above ₹499</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <RotateCcw className="w-6 h-6 text-[#FFC200] shrink-0" />
            <div>
              <p className="text-xs font-bold text-white">Easy 10-Day Returns</p>
              <p className="text-[11px] text-slate-400">Hassle-free doorstep pickup</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-6 h-6 text-[#FFC200] shrink-0" />
            <div>
              <p className="text-xs font-bold text-white">100% Genuine Products</p>
              <p className="text-[11px] text-slate-400">Verified brands &amp; warranty</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Coins className="w-6 h-6 text-[#FFC200] shrink-0" />
            <div>
              <p className="text-xs font-bold text-white">SuperCoins Rewards</p>
              <p className="text-[11px] text-slate-400">Earn on every order &amp; save extra</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-2 md:grid-cols-4 gap-8 text-xs">
        <div className="col-span-2 md:col-span-1">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg bg-[#2874F0] text-white flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <span className="font-display text-lg font-extrabold text-white">
              Cart<span className="text-[#FFC200]">Sphere</span>
            </span>
          </div>
          <p className="text-slate-400 leading-relaxed">
            Your smart online marketplace for mobiles, laptops, everyday electronics, fashion,
            cooking essentials, beauty &amp; fresh groceries across India.
          </p>
        </div>

        <div>
          <h4 className="font-bold uppercase tracking-wider text-slate-400 mb-3">Shop Categories</h4>
          <ul className="space-y-2">
            {['Mobiles', 'Laptops', 'Electronics', 'Home & Kitchen'].map((cat) => (
              <li key={cat}>
                <button
                  type="button"
                  onClick={() => {
                    onSelectCategory(cat);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-[#FFC200] transition"
                >
                  {cat}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-bold uppercase tracking-wider text-slate-400 mb-3">More Aisles</h4>
          <ul className="space-y-2">
            {['Fashion', 'Appliances', 'Beauty', 'Grocery'].map((cat) => (
              <li key={cat}>
                <button
                  type="button"
                  onClick={() => {
                    onSelectCategory(cat);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-[#FFC200] transition"
                >
                  {cat}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-bold uppercase tracking-wider text-slate-400 mb-3">Buyer Care</h4>
          <ul className="space-y-2 text-slate-400">
            <li>
              <button
                type="button"
                onClick={onOpenPlus}
                className="text-[#FFC200] font-semibold hover:underline transition"
              >
                Explore CartSphere Plus
              </button>
            </li>
            <li>24x7 CartSphere AI Help</li>
            <li>Payments &amp; SuperCoins FAQ</li>
            <li>Shipping &amp; Delivery Policy</li>
            <li>Cancellation &amp; Returns</li>
          </ul>
        </div>
      </div>

      <div className="bg-[#111A2B] py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400">
          <span>&copy; {new Date().getFullYear()} CartSphere Marketplace. All rights reserved.</span>
          <span>Safe Demo Checkout &bull; SuperCoins Rewards Enabled</span>
        </div>
      </div>
    </footer>
  );
}
