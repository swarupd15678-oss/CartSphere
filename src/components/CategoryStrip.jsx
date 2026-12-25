import React from 'react';
import {
  LayoutGrid,
  Smartphone,
  Laptop,
  Headphones,
  Shirt,
  ChefHat,
  Wind,
  Sparkles,
  ShoppingBasket,
} from 'lucide-react';
import { CATEGORIES } from '../data/products';

const ICON_MAP = {
  LayoutGrid,
  Smartphone,
  Laptop,
  Headphones,
  Shirt,
  ChefHat,
  Wind,
  Sparkles,
  ShoppingBasket,
};

export default function CategoryStrip({ selectedCategory, onSelectCategory }) {
  return (
    <section className="bg-white border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-3 sm:px-6">
        <div className="flex items-center gap-2 sm:gap-3 overflow-x-auto no-scrollbar py-3">
          {CATEGORIES.map((cat) => {
            const Icon = ICON_MAP[cat.icon] || LayoutGrid;
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition border ${
                  isActive
                    ? 'bg-[#2874F0] text-white border-[#2874F0] shadow-sm'
                    : 'bg-slate-50 text-slate-700 border-slate-200/80 hover:border-[#2874F0]/40 hover:bg-blue-50/70 hover:text-[#2874F0]'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-[#FFC200]' : 'text-[#2874F0]'}`} />
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
