import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, ArrowRight, Zap } from 'lucide-react';
import { HERO_SLIDES } from '../data/products';

export default function HeroCarousel({ onSelectCategory }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % HERO_SLIDES.length);
    }, 5200);
    return () => clearInterval(timer);
  }, []);

  const prev = () => setIndex((i) => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  const next = () => setIndex((i) => (i + 1) % HERO_SLIDES.length);

  const slide = HERO_SLIDES[index];

  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-6 pt-4">
      <div
        className={`relative rounded-2xl overflow-hidden bg-gradient-to-r ${slide.gradient} text-white shadow-card min-h-[250px] sm:min-h-[310px] grid grid-cols-1 md:grid-cols-12 items-center transition-all duration-500`}
      >
        {/* Text Content */}
        <div className="md:col-span-7 p-6 sm:p-10 z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFC200] text-[#172337] text-[11px] font-extrabold uppercase tracking-wider mb-3">
            <Zap className="w-3.5 h-3.5" />
            {slide.badge} &bull; {slide.eyebrow}
          </div>
          <h2 className="font-display text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
            {slide.title}
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-blue-100 max-w-lg leading-relaxed">
            {slide.subtitle}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onSelectCategory(slide.category)}
              className="px-5 py-2.5 rounded-lg bg-[#FFC200] hover:bg-[#E6AE00] text-[#172337] font-display font-bold text-sm shadow hover:shadow-md transition flex items-center gap-2"
            >
              {slide.cta}
              <ArrowRight className="w-4 h-4" />
            </button>
            <span className="text-xs text-blue-100 font-medium">
              Earn ~2% SuperCoins on every order
            </span>
          </div>
        </div>

        {/* Visual Side */}
        <div className="md:col-span-5 h-44 md:h-full relative overflow-hidden">
          <img
            src={slide.image}
            alt={slide.title}
            className="w-full h-full object-cover md:rounded-l-[48px] opacity-95"
          />
          <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-[#164AA8]/60 via-transparent to-transparent pointer-events-none" />
        </div>

        {/* Controls */}
        <button
          type="button"
          onClick={prev}
          aria-label="Previous slide"
          className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#172337] flex items-center justify-center shadow-md transition z-20"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={next}
          aria-label="Next slide"
          className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#172337] flex items-center justify-center shadow-md transition z-20"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Indicators */}
        <div className="absolute bottom-3 left-6 sm:left-10 flex items-center gap-2 z-20">
          {HERO_SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setIndex(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`h-2 rounded-full transition-all ${
                idx === index ? 'w-7 bg-[#FFC200]' : 'w-2 bg-white/50 hover:bg-white/80'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
