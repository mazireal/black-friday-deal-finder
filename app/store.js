// State, filtering and deal maths for the deal finder.

import { DEALS } from './data.js';

export const money = (n) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: n % 1 === 0 ? 0 : 2 });

export const savingOf = (deal) => Math.max(0, deal.was - deal.price);

export const discountOf = (deal) =>
  deal.was > 0 ? Math.round(((deal.was - deal.price) / deal.was) * 100) : 0;

// An honest signal for whether a deal is really a deal, from the depth of the
// cut against the retailer's usual price at check time.
export function verdictOf(deal) {
  const pct = discountOf(deal);
  if (pct >= 55) return { key: 'real', label: 'Real deal', why: `${pct}% off the usual price — half price or better. Cuts this deep are the point of Black Friday.` };
  if (pct >= 35) return { key: 'strong', label: 'Strong cut', why: `${pct}% off the usual price, saving ${money(savingOf(deal))}. Well beyond a routine sale price.` };
  if (pct >= 20) return { key: 'solid', label: 'Solid saving', why: `${pct}% off the usual price. A genuine saving, though this category often discounts through the year.` };
  return { key: 'modest', label: 'Modest cut', why: `Only ${pct}% off the usual price. Worth it if you wanted the product anyway; not a doorbuster.` };
}

export const CATEGORIES = [...new Set(DEALS.map((d) => d.category))].sort();
export const STORES = [...new Set(DEALS.map((d) => d.store))].sort();
export const MAX_PRICE = Math.ceil(Math.max(...DEALS.map((d) => d.price)));

export const state = {
  query: '',
  category: 'All',
  store: 'All',
  minDiscount: 0,
  maxPrice: MAX_PRICE,
  sort: 'discount',
  realOnly: false,
};

const SORTS = {
  discount: (a, b) => discountOf(b) - discountOf(a) || savingOf(b) - savingOf(a),
  saving: (a, b) => savingOf(b) - savingOf(a),
  priceAsc: (a, b) => a.price - b.price,
  priceDesc: (a, b) => b.price - a.price,
  name: (a, b) => a.name.localeCompare(b.name),
};

export function visibleDeals() {
  const q = state.query.trim().toLowerCase();
  const list = DEALS.filter((d) => {
    if (state.category !== 'All' && d.category !== state.category) return false;
    if (state.store !== 'All' && d.store !== state.store) return false;
    if (discountOf(d) < state.minDiscount) return false;
    if (d.price > state.maxPrice) return false;
    if (state.realOnly && verdictOf(d).key === 'modest') return false;
    if (q) {
      const hay = `${d.name} ${d.brand} ${d.category} ${d.store} ${d.specs.join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  return list.sort(SORTS[state.sort] ?? SORTS.discount);
}

export function topPicks(n = 3) {
  return [...DEALS].sort(SORTS.discount).slice(0, n);
}

export function similarDeals(deal, n = 3) {
  return DEALS.filter((d) => d.id !== deal.id && d.category === deal.category)
    .sort(SORTS.discount)
    .slice(0, n);
}

export function dealById(id) {
  return DEALS.find((d) => d.id === id) ?? null;
}

export function siteStats() {
  const best = topPicks(1)[0];
  return {
    count: DEALS.length,
    stores: STORES.length,
    bestDiscount: best ? discountOf(best) : 0,
    totalSaving: DEALS.reduce((sum, d) => sum + savingOf(d), 0),
    realDeals: DEALS.filter((d) => ['real', 'strong'].includes(verdictOf(d).key)).length,
  };
}

// Watchlist and compare selections persist in the browser.
const WATCH_KEY = 'doorbuster-watchlist';
const COMPARE_KEY = 'doorbuster-compare';

function readList(key) {
  try {
    const raw = localStorage.getItem(key);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.filter((id) => dealById(id)) : [];
  } catch {
    return [];
  }
}

function writeList(key, list) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch {
    // Storage can be unavailable (private mode); the lists still work in memory.
  }
}

export const watchlist = {
  ids: readList(WATCH_KEY),
  has(id) { return this.ids.includes(id); },
  toggle(id) {
    this.ids = this.has(id) ? this.ids.filter((x) => x !== id) : [...this.ids, id];
    writeList(WATCH_KEY, this.ids);
    return this.has(id);
  },
  deals() { return this.ids.map(dealById).filter(Boolean); },
};

export const compare = {
  ids: readList(COMPARE_KEY).slice(0, 3),
  has(id) { return this.ids.includes(id); },
  toggle(id) {
    if (this.has(id)) {
      this.ids = this.ids.filter((x) => x !== id);
    } else if (this.ids.length < 3) {
      this.ids = [...this.ids, id];
    }
    writeList(COMPARE_KEY, this.ids);
    return this.has(id);
  },
  deals() { return this.ids.map(dealById).filter(Boolean); },
};
