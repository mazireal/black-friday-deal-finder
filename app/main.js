// Boot and routing for the deal finder. Hash routes keep the site a single
// static page: #/ home, #/deal/<id>, #/watchlist, #/compare, #/about.

import { CHECKED_AT } from './data.js';
import { state, MAX_PRICE, money, dealById, watchlist, compare } from './store.js';
import { homeView, dealView, watchlistView, compareView, aboutView, notFoundView } from './views.js';

const app = document.getElementById('app');
document.getElementById('checked-at').textContent = CHECKED_AT;

function refreshCounts() {
  document.getElementById('watch-count').textContent = watchlist.ids.length;
  document.getElementById('compare-count').textContent = compare.ids.length;
}

function setActiveNav(route) {
  document.querySelectorAll('[data-nav]').forEach((a) => {
    a.classList.toggle('active', a.dataset.nav === route);
  });
}

function render() {
  const hash = location.hash || '#/';
  const parts = hash.replace(/^#\//, '').split('/');
  refreshCounts();
  if (parts[0] === '' || parts[0] === undefined) {
    setActiveNav('home');
    app.innerHTML = homeView();
    bindHome();
  } else if (parts[0] === 'deal') {
    const deal = dealById(parts[1]);
    setActiveNav('home');
    app.innerHTML = deal ? dealView(deal) : notFoundView();
  } else if (parts[0] === 'watchlist') {
    setActiveNav('watchlist');
    app.innerHTML = watchlistView();
  } else if (parts[0] === 'compare') {
    setActiveNav('compare');
    app.innerHTML = compareView();
  } else if (parts[0] === 'about') {
    setActiveNav('about');
    app.innerHTML = aboutView();
  } else {
    setActiveNav('home');
    app.innerHTML = notFoundView();
  }
  window.scrollTo(0, 0);
}

function rerenderKeepingFocus() {
  const active = document.activeElement;
  const id = active && active.id ? active.id : null;
  const value = id === 'search' ? active.value : null;
  render();
  if (id) {
    const next = document.getElementById(id);
    if (next) {
      next.focus();
      if (value !== null && next.setSelectionRange) {
        next.setSelectionRange(value.length, value.length);
      }
    }
  }
}

function bindHome() {
  const search = document.getElementById('search');
  if (search) {
    search.addEventListener('input', () => {
      state.query = search.value;
      rerenderKeepingFocus();
    });
  }
  const sort = document.getElementById('sort');
  if (sort) sort.addEventListener('change', () => { state.sort = sort.value; render(); });
  const storeFilter = document.getElementById('store-filter');
  if (storeFilter) storeFilter.addEventListener('change', () => { state.store = storeFilter.value; render(); });
  const discount = document.getElementById('discount-range');
  if (discount) {
    discount.addEventListener('input', () => {
      state.minDiscount = Number(discount.value);
      document.getElementById('discount-out').textContent = `${state.minDiscount}%`;
    });
    discount.addEventListener('change', render);
  }
  const price = document.getElementById('price-range');
  if (price) {
    price.addEventListener('input', () => {
      state.maxPrice = Number(price.value);
      document.getElementById('price-out').textContent = money(state.maxPrice);
    });
    price.addEventListener('change', render);
  }
  const realOnly = document.getElementById('real-only');
  if (realOnly) realOnly.addEventListener('change', () => { state.realOnly = realOnly.checked; render(); });
  const reset = document.getElementById('reset-filters');
  if (reset) {
    reset.addEventListener('click', () => {
      Object.assign(state, { query: '', category: 'All', store: 'All', minDiscount: 0, maxPrice: MAX_PRICE, sort: 'discount', realOnly: false });
      render();
    });
  }
  app.querySelectorAll('[data-category]').forEach((chip) => {
    chip.addEventListener('click', () => {
      state.category = chip.dataset.category;
      render();
    });
  });
}

app.addEventListener('click', (event) => {
  const watchBtn = event.target.closest('[data-watch]');
  if (watchBtn) {
    watchlist.toggle(watchBtn.dataset.watch);
    render();
    return;
  }
  const compareBtn = event.target.closest('[data-compare]');
  if (compareBtn) {
    const id = compareBtn.dataset.compare;
    if (!compare.has(id) && compare.ids.length >= 3) {
      compareBtn.textContent = 'Max 3';
      setTimeout(render, 900);
      return;
    }
    compare.toggle(id);
    render();
  }
});

// Screenshot staging: ?shot=compare seeds the compare list with three strong
// deals so the compare view can be captured populated. Normal visits are unaffected.
const shot = new URLSearchParams(location.search).get('shot');
if (shot === 'compare' && compare.ids.length === 0) {
  for (const id of ['sony-xm5', 'beats-studio-pro', 'sony-mdrex14ap']) compare.toggle(id);
}
if (shot === 'cover') document.body.classList.add('shot-cover');

window.addEventListener('hashchange', render);
render();
