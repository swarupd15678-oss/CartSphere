import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  X,
  Send,
  Camera,
  ShoppingCart,
  Heart,
  Zap,
  ShieldCheck,
  Coins,
  Star,
  Image as ImageIcon,
  CheckCircle2,
  Bot,
} from 'lucide-react';
import { formatINR } from '../data/products';
import { formatCoins } from '../utils/authStore';
import { generateAgentResponse, runVisualSearch } from '../utils/aiAgent';

const QUICK_PROMPTS = [
  'Find me a good phone under ₹20,000',
  'Suggest cooking items',
  "Show today's best deals",
  'How many SuperCoins do I have?',
];

export default function AIAssistant({
  isOpen,
  onToggle,
  onClose,
  user,
  superCoins,
  useCoins,
  cartCount,
  wishlistIds,
  initialMessages,
  onMessagesChange,
  onAddToCart,
  onToggleWishlist,
  onOrderNow,
}) {
  const buildWelcome = () => ({
    id: 'welcome',
    role: 'assistant',
    text: `Hi ${user?.name?.split(' ')[0] || 'there'}! I'm CartSphere AI. Ask me for product recommendations by budget, upload a photo to find similar items, or order directly from chat!`,
    products: [],
    timestamp: Date.now(),
  });

  const [messages, setMessages] = useState(() =>
    Array.isArray(initialMessages) && initialMessages.length > 0
      ? initialMessages
      : [buildWelcome()]
  );

  // Sync chat history back to per-account storage (skip transient blob image URLs)
  useEffect(() => {
    if (!onMessagesChange) return;
    const serializable = messages.slice(-40).map((m) => ({
      ...m,
      imageUrl: m.imageUrl && m.imageUrl.startsWith('blob:') ? null : m.imageUrl,
    }));
    onMessagesChange(serializable);
  }, [messages, onMessagesChange]);
  const [input, setInput] = useState('');
  const [attachedFile, setAttachedFile] = useState(null);
  const [attachedPreview, setAttachedPreview] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  const [isScanningImage, setIsScanningImage] = useState(false);

  const fileInputRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping, isOpen]);

  useEffect(() => {
    return () => {
      if (attachedPreview) URL.revokeObjectURL(attachedPreview);
    };
  }, [attachedPreview]);

  const clearAttachment = () => {
    if (attachedPreview) URL.revokeObjectURL(attachedPreview);
    setAttachedFile(null);
    setAttachedPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: 'Please attach an image file (JPG, PNG, or WebP) so I can run visual product matching.',
          products: [],
          timestamp: Date.now(),
        },
      ]);
      return;
    }
    if (attachedPreview) URL.revokeObjectURL(attachedPreview);
    setAttachedFile(file);
    setAttachedPreview(URL.createObjectURL(file));
  };

  const sendMessage = async (overrideText) => {
    const text = (overrideText !== undefined ? overrideText : input).trim();
    const currentFile = attachedFile;
    const currentPreview = attachedPreview;

    if (!text && !currentFile) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: text || `Visual search: ${currentFile?.name || 'Uploaded image'}`,
      imageUrl: currentPreview || null,
      imageName: currentFile?.name || null,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    // Keep preview URL alive inside chat bubble by not revoking it here
    setAttachedFile(null);
    setAttachedPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    setIsTyping(true);
    setIsScanningImage(Boolean(currentFile));

    let reply;
    if (currentFile) {
      reply = await runVisualSearch(currentFile, text);
    } else {
      await new Promise((res) => setTimeout(res, 350));
      reply = generateAgentResponse(text, { superCoins, cartCount });
    }

    setMessages((prev) => [
      ...prev,
      {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: reply.text,
        products: reply.products || [],
        isRefusal: Boolean(reply.isRefusal),
        matchLabel: reply.matchLabel || null,
        timestamp: Date.now(),
      },
    ]);
    setIsScanningImage(false);
    setIsTyping(false);
  };

  const handleInstantOrder = (product) => {
    const summary = onOrderNow(product);
    if (summary) {
      setMessages((prev) => [
        ...prev,
        {
          id: `ord-${Date.now()}`,
          role: 'assistant',
          isOrderConfirm: true,
          text: `Order confirmed for ${product.name}! Paid ${formatINR(summary.payableTotal)}${
            summary.coinDiscount > 0 ? ` (saved ${formatINR(summary.coinDiscount)} with SuperCoins)` : ''
          } and earned +${summary.earnedCoins} SuperCoins!`,
          products: [],
          timestamp: Date.now(),
        },
      ]);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <>
      {/* Slide-Up AI Chat Widget */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="false"
          aria-label="CartSphere AI Shopping Assistant"
          className="fixed bottom-24 right-3 sm:right-6 z-50 w-[calc(100vw-24px)] sm:w-[410px] h-[590px] max-h-[calc(100vh-120px)] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-slide-up"
        >
          {/* Header */}
          <div className="px-4 py-3.5 bg-gradient-to-r from-[#164AA8] via-[#2874F0] to-[#3B8BF5] text-white flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center border border-white/25">
                <Bot className="w-5 h-5 text-[#FFC200]" />
              </div>
              <div>
                <h3 className="font-display text-sm font-extrabold leading-tight flex items-center gap-1.5">
                  CartSphere AI
                  <span className="inline-block w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
                </h3>
                <p className="text-[11px] text-blue-100">
                  Visual Search &bull; Instant Orders &bull; Safe Help
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close CartSphere AI"
              className="w-8 h-8 rounded-full hover:bg-white/20 flex items-center justify-center transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Info Strip */}
          <div className="px-3.5 py-1.5 bg-amber-50 border-b border-amber-100 flex items-center justify-between text-[11px] text-amber-900 shrink-0">
            <span className="flex items-center gap-1 font-semibold">
              <Coins className="w-3.5 h-3.5 text-amber-500" />
              {formatCoins(superCoins)} Coins {useCoins ? '(Auto-Applied)' : '(Toggle in Cart)'}
            </span>
            <span className="flex items-center gap-1 text-[10px] font-medium text-emerald-700">
              <ShieldCheck className="w-3.5 h-3.5" />
              Buyer-Safe
            </span>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto thin-scroll p-3.5 space-y-3 bg-[#F1F3F6]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-sm ${
                    msg.role === 'user'
                      ? 'bg-[#2874F0] text-white rounded-br-sm'
                      : msg.isRefusal
                        ? 'bg-slate-800 text-slate-100 rounded-bl-sm border border-slate-700'
                        : msg.isOrderConfirm
                          ? 'bg-emerald-50 text-emerald-900 border border-emerald-200 rounded-bl-sm'
                          : 'bg-white text-slate-800 rounded-bl-sm border border-slate-200/80'
                  }`}
                >
                  {msg.imageUrl && (
                    <div className="mb-2 rounded-lg overflow-hidden border border-white/20">
                      <img
                        src={msg.imageUrl}
                        alt={msg.imageName || 'Uploaded product'}
                        className="w-full max-h-40 object-cover bg-white"
                      />
                    </div>
                  )}

                  {msg.isRefusal && (
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#FFC200] mb-1">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Shopping Assistant Only
                    </div>
                  )}

                  {msg.isOrderConfirm && (
                    <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-emerald-700 mb-1">
                      <CheckCircle2 className="w-4 h-4" />
                      Instant Order Confirmed
                    </div>
                  )}

                  {msg.matchLabel && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 text-[#2874F0] text-[10px] font-bold mb-1.5">
                      <ImageIcon className="w-3 h-3" />
                      Visual Match: {msg.matchLabel}
                    </span>
                  )}

                  <p>{msg.text}</p>
                </div>

                {/* Inline AI Product Cards with Direct Shopping Actions */}
                {msg.products?.length > 0 && (
                  <div className="mt-2 w-full space-y-2">
                    {msg.products.map((product) => {
                      const saved = wishlistIds.includes(product.id);
                      return (
                        <div
                          key={`${msg.id}-${product.id}`}
                          className="bg-white rounded-xl border border-slate-200 p-2.5 shadow-sm hover:border-[#2874F0]/40 transition"
                        >
                          <div className="flex gap-2.5">
                            <img
                              src={product.image}
                              alt={product.name}
                              className="w-16 h-16 rounded-lg object-cover bg-slate-100 shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-[11px] font-bold text-[#172337] line-clamp-2 leading-tight">
                                {product.name}
                              </p>
                              <div className="mt-1 flex items-center gap-2 flex-wrap">
                                <span className="font-display text-xs font-extrabold text-[#172337]">
                                  {formatINR(product.price)}
                                </span>
                                <span className="text-[10px] text-slate-400 line-through">
                                  {formatINR(product.originalPrice)}
                                </span>
                                <span className="inline-flex items-center gap-0.5 px-1 py-0.2 rounded bg-[#388E3C] text-white text-[9px] font-bold">
                                  {product.rating}
                                  <Star className="w-2 h-2 fill-current" />
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Direct Actions: Add to Cart, Save to Wishlist, Order Now */}
                          <div className="mt-2.5 grid grid-cols-12 gap-1.5">
                            <button
                              type="button"
                              onClick={() => onAddToCart(product)}
                              className="col-span-5 py-1.5 px-2 rounded-lg bg-[#FFC200] hover:bg-[#E6AE00] text-[#172337] text-[10px] font-extrabold flex items-center justify-center gap-1 transition"
                            >
                              <ShoppingCart className="w-3 h-3" />
                              Add to Cart
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleWishlist(product)}
                              className={`col-span-3 py-1.5 px-1.5 rounded-lg border text-[10px] font-bold flex items-center justify-center gap-1 transition ${
                                saved
                                  ? 'bg-rose-500 border-rose-500 text-white'
                                  : 'bg-white border-slate-200 text-slate-600 hover:border-rose-300 hover:text-rose-500'
                              }`}
                              title="Save to Wishlist"
                            >
                              <Heart className={`w-3 h-3 ${saved ? 'fill-current' : ''}`} />
                              {saved ? 'Saved' : 'Save'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleInstantOrder(product)}
                              className="col-span-4 py-1.5 px-2 rounded-lg bg-[#FB641B] hover:bg-[#e55610] text-white text-[10px] font-extrabold flex items-center justify-center gap-1 transition"
                            >
                              <Zap className="w-3 h-3" />
                              Order Now
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}

            {isTyping && (
              <div className="flex items-start">
                <div className="bg-white border border-slate-200 rounded-2xl rounded-bl-sm px-4 py-2.5 shadow-sm flex items-center gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#2874F0] animate-bounce" />
                    <span
                      className="w-2 h-2 rounded-full bg-[#2874F0] animate-bounce"
                      style={{ animationDelay: '0.12s' }}
                    />
                    <span
                      className="w-2 h-2 rounded-full bg-[#2874F0] animate-bounce"
                      style={{ animationDelay: '0.24s' }}
                    />
                  </div>
                  {isScanningImage && (
                    <span className="text-[11px] font-medium text-slate-600">
                      Scanning photo for matching products...
                    </span>
                  )}
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Starter Prompt Chips */}
          {messages.length <= 2 && (
            <div className="px-3 py-2 bg-white border-t border-slate-100 flex gap-1.5 overflow-x-auto no-scrollbar shrink-0">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  className="px-2.5 py-1 rounded-full bg-blue-50 hover:bg-blue-100 text-[#2874F0] text-[11px] font-semibold whitespace-nowrap shrink-0 border border-blue-100 transition"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          {/* Attached Image Preview */}
          {attachedPreview && (
            <div className="px-3 py-2 bg-slate-50 border-t border-slate-200 flex items-center gap-2.5 shrink-0">
              <img
                src={attachedPreview}
                alt="Selected upload"
                className="w-11 h-11 rounded-lg object-cover border border-slate-200"
              />
              <div className="flex-1 min-w-0">
                <p className="text-[11px] font-bold text-[#172337] truncate">
                  {attachedFile?.name}
                </p>
                <p className="text-[10px] text-emerald-700">Ready for visual product search</p>
              </div>
              <button
                type="button"
                onClick={clearAttachment}
                aria-label="Remove attached image"
                className="p-1 text-slate-400 hover:text-red-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Input Bar */}
          <div className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
              aria-label="Upload product image for visual search"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Upload photo for visual product search"
              aria-label="Upload product photo"
              className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-blue-50 text-slate-600 hover:text-[#2874F0] flex items-center justify-center shrink-0 transition"
            >
              <Camera className="w-4 h-4" />
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={attachedFile ? 'Add optional hint or press send...' : 'Ask for deals, phones, cooking...'}
              className="flex-1 px-3 py-2 text-xs rounded-xl bg-slate-100 focus:bg-white border border-transparent focus:border-[#2874F0] outline-none transition"
            />

            <button
              type="button"
              onClick={() => sendMessage()}
              disabled={!input.trim() && !attachedFile}
              aria-label="Send message"
              className="w-9 h-9 rounded-xl bg-[#2874F0] hover:bg-[#1B5BC7] disabled:bg-slate-300 text-white flex items-center justify-center shrink-0 transition shadow-sm"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Prominent Animated Floating Trigger Button */}
      <div className="fixed bottom-5 right-4 sm:right-6 z-40">
        {!isOpen && (
          <span className="absolute inset-0 rounded-full bg-[#2874F0] animate-pulse-ring pointer-events-none" />
        )}
        <button
          type="button"
          onClick={onToggle}
          aria-label={isOpen ? 'Close CartSphere AI' : 'Open CartSphere AI Shopping Assistant'}
          className={`relative flex items-center gap-2 rounded-full shadow-float transition-all duration-200 ${
            isOpen
              ? 'w-14 h-14 justify-center bg-[#172337] hover:bg-slate-800 text-white'
              : 'pl-4 pr-5 py-3.5 bg-[#2874F0] hover:bg-[#1B5BC7] text-white animate-float border-2 border-[#FFC200]'
          }`}
        >
          {isOpen ? (
            <X className="w-6 h-6" />
          ) : (
            <>
              <Sparkles className="w-5 h-5 text-[#FFC200]" />
              <span className="font-display text-sm font-extrabold whitespace-nowrap">
                CartSphere AI
              </span>
            </>
          )}
        </button>
      </div>
    </>
  );
}
