import React, { useState } from 'react';
import {
  ShoppingBag,
  Eye,
  EyeOff,
  Coins,
  Sparkles,
  Heart,
  ShieldCheck,
  ArrowRight,
  Mail,
  Lock,
  User,
  UserPlus,
  LogIn,
} from 'lucide-react';
import { loginAccount, registerAccount } from '../utils/authStore';

export default function LoginGate({ onAuthSuccess }) {
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [name, setName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [errorCode, setErrorCode] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateAndSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setErrorCode('');
    setIsSubmitting(true);

    try {
      const result =
        mode === 'signup'
          ? await registerAccount({ name, identifier, password })
          : await loginAccount({ identifier, password });

      if (!result.ok) {
        setError(result.message);
        setErrorCode(result.code);
        return;
      }

      onAuthSuccess(result.user, result.data, result.isNewAccount);
    } finally {
      setIsSubmitting(false);
    }
  };

  const switchMode = (targetMode) => {
    setMode(targetMode || (mode === 'login' ? 'signup' : 'login'));
    setError('');
    setErrorCode('');
  };

  return (
    <div className="min-h-screen w-full bg-[#F1F3F6] flex flex-col justify-center items-center p-4 sm:p-6">
      {/* Subtle top brand bar */}
      <div className="mb-6 flex items-center gap-2.5">
        <div className="w-10 h-10 rounded-xl bg-[#2874F0] text-white flex items-center justify-center shadow-md">
          <ShoppingBag className="w-5 h-5" />
        </div>
        <div className="leading-tight">
          <span className="font-display text-2xl font-extrabold tracking-tight text-[#2874F0]">
            Cart<span className="text-[#172337]">Sphere</span>
          </span>
          <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Smart Indian Marketplace
          </span>
        </div>
      </div>

      {/* Flipkart-style Split Card */}
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-12 border border-slate-200/80 animate-slide-up">
        {/* Left Electric Blue Panel */}
        <div className="md:col-span-5 bg-[#2874F0] text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-white/10 pointer-events-none" />
          <div className="absolute -bottom-20 -left-16 w-56 h-56 rounded-full bg-[#FFC200]/20 pointer-events-none" />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold tracking-wide mb-6">
              <ShoppingBag className="w-3.5 h-3.5 text-[#FFC200]" />
              CartSphere Plus
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              {mode === 'login' ? 'Login' : 'Sign Up'}
            </h1>
            <p className="mt-4 text-blue-100 text-sm sm:text-base leading-relaxed">
              {mode === 'login'
                ? 'Get access to your saved Orders, Wishlist, SuperCoins & AI Shopping Assistant'
                : 'New to CartSphere? Create your account to unlock 50 welcome SuperCoins & your private buyer dashboard'}
            </p>

            <ul className="mt-8 space-y-3 text-sm text-blue-50">
              <li className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                  <Coins className="w-4 h-4 text-[#FFC200]" />
                </span>
                50 welcome SuperCoins for new accounts
              </li>
              <li className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4 text-[#FFC200]" />
                </span>
                CartSphere AI with Visual Photo Search
              </li>
              <li className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                  <Heart className="w-4 h-4 text-[#FFC200]" />
                </span>
                Orders, coins &amp; wishlist saved per email
              </li>
            </ul>
          </div>

          <div className="relative z-10 mt-10 pt-6 border-t border-white/15 flex items-center gap-2 text-xs text-blue-100">
            <ShieldCheck className="w-4 h-4 text-[#FFC200] shrink-0" />
            <span>Each email keeps its own separate orders, cart &amp; SuperCoins.</span>
          </div>
        </div>

        {/* Right Crisp White Form Panel */}
        <div className="md:col-span-7 p-8 sm:p-10 flex flex-col justify-between bg-white">
          <div>
            {/* Mode Tabs */}
            <div className="flex rounded-xl bg-slate-100 p-1 mb-6">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`flex-1 py-2 rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition ${
                  mode === 'login'
                    ? 'bg-white text-[#2874F0] shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <LogIn className="w-4 h-4" />
                Login
              </button>
              <button
                type="button"
                onClick={() => switchMode('signup')}
                className={`flex-1 py-2 rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition ${
                  mode === 'signup'
                    ? 'bg-white text-[#2874F0] shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <UserPlus className="w-4 h-4" />
                Sign Up (New User)
              </button>
            </div>

            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-xl font-bold text-[#172337]">
                {mode === 'login' ? 'Welcome back!' : 'Create your CartSphere account'}
              </h2>
              {mode === 'signup' && (
                <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800">
                  +50 Coins
                </span>
              )}
            </div>

            <form onSubmit={validateAndSubmit} className="space-y-4" noValidate>
              {mode === 'signup' && (
                <div>
                  <label
                    htmlFor="auth-name"
                    className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5"
                  >
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="auth-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., Aarav Sharma"
                      className="w-full pl-10 pr-4 py-3 text-sm rounded-lg border border-slate-300 focus:border-[#2874F0] focus:ring-2 focus:ring-[#2874F0]/20 outline-none transition"
                    />
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-identifier"
                  className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5"
                >
                  Email or Mobile Number
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="auth-identifier"
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="Enter email (e.g., buyer@cartsphere.in) or 10-digit mobile"
                    className="w-full pl-10 pr-4 py-3 text-sm rounded-lg border border-slate-300 focus:border-[#2874F0] focus:ring-2 focus:ring-[#2874F0]/20 outline-none transition"
                    autoComplete="username"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      mode === 'login'
                        ? 'Enter your account password'
                        : 'Create a password (min. 6 characters)'
                    }
                    className="w-full pl-10 pr-11 py-3 text-sm rounded-lg border border-slate-300 focus:border-[#2874F0] focus:ring-2 focus:ring-[#2874F0]/20 outline-none transition"
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#2874F0] p-1 transition"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5 space-y-2"
                >
                  <p>{error}</p>
                  {errorCode === 'ACCOUNT_NOT_FOUND' && (
                    <button
                      type="button"
                      onClick={() => switchMode('signup')}
                      className="inline-flex items-center gap-1 font-bold text-[#2874F0] hover:underline"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      Switch to Sign Up with this email
                    </button>
                  )}
                  {errorCode === 'ACCOUNT_EXISTS' && (
                    <button
                      type="button"
                      onClick={() => switchMode('login')}
                      className="inline-flex items-center gap-1 font-bold text-[#2874F0] hover:underline"
                    >
                      <LogIn className="w-3.5 h-3.5" />
                      Switch to Login instead
                    </button>
                  )}
                </div>
              )}

              <p className="text-[11px] text-slate-500 leading-relaxed">
                By continuing, you agree to CartSphere&apos;s Terms of Use and Privacy Policy.
              </p>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 rounded-lg bg-[#FFC200] hover:bg-[#E6AE00] disabled:opacity-60 text-[#172337] font-display font-bold text-sm shadow-sm hover:shadow transition flex items-center justify-center gap-2"
              >
                {mode === 'login' ? 'Login to My Account' : 'Create Account & Start Shopping'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Clear per-account note */}
            <div className="mt-5 rounded-lg bg-blue-50 border border-blue-100 px-3.5 py-2.5 text-xs text-[#164AA8] flex items-start gap-2">
              <Sparkles className="w-4 h-4 shrink-0 mt-0.5 text-[#2874F0]" />
              <span>
                <strong>Account Persistence:</strong> New users must <strong>Sign Up</strong> first.
                Returning users can <strong>Log In</strong> with the same email &amp; password to
                restore their exact previous orders, SuperCoins, wishlist &amp; cart.
              </span>
            </div>
          </div>

          <div className="mt-8 pt-5 border-t border-slate-100 text-center">
            <button
              type="button"
              onClick={() => switchMode()}
              className="text-sm font-semibold text-[#2874F0] hover:text-[#1B5BC7] hover:underline transition"
            >
              {mode === 'login'
                ? 'New to CartSphere? Create an account (Sign Up)'
                : 'Already signed up? Log in to your account'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
