import React from 'react';
import { ArrowRight } from 'lucide-react';
import { BENTO_PROMOS } from '../data/products';

export default function BentoPromoGrid({ onSelectCategory }) {
  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-6 mt-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 auto-rows-[175px]">
        {BENTO_PROMOS.map((promo) => (
          <button
            key={promo.id}
            type="button"
            onClick={() => onSelectCategory(promo.category)}
            className={`${promo.span} group relative rounded-2xl overflow-hidden text-left shadow-card hover:shadow-card-hover transition-all duration-300 border border-slate-200/80`}
          >
            <img
              src={promo.image}
              alt={promo.title}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#172337]/90 via-[#172337]/40 to-transparent" />
            <div className="relative z-10 h-full p-5 flex flex-col justify-end text-white">
              <span
                className={`inline-block w-fit px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider mb-2 ${promo.accent}`}
              >
                {promo.tag}
              </span>
              <h3 className="font-display text-lg sm:text-xl font-extrabold leading-tight">
                {promo.title}
              </h3>
              <p className="text-xs text-slate-200 mt-1 max-w-sm">{promo.subtitle}</p>
              <span className="mt-2.5 inline-flex items-center gap-1 text-xs font-bold text-[#FFC200] group-hover:gap-2 transition-all">
                Shop Now <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
