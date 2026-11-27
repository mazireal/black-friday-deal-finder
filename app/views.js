// Rendering for the deal finder: home grid, deal pages, watchlist, compare, about.

import { CHECKED_AT, DEALS } from './data.js';
import {
  CATEGORIES, STORES, MAX_PRICE, state, money, savingOf, discountOf, verdictOf,
  visibleDeals, topPicks, similarDeals, siteStats, watchlist, compare,
} from './store.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Simple category artwork drawn as inline SVG, so the site needs no image files.
const ART = {
  TVs: { bg: 'linear-gradient(135deg,#3b2d5c,#7a4fa3)', path: 'M6 22h52v30H6z M22 58h20 M32 52v6' },
  Audio: { bg: 'linear-gradient(135deg,#0f4c5c,#2a9d8f)', path: 'M14 44V30a18 18 0 0 1 36 0v14 M10 40h8v14h-8z M46 40h8v14h-8z' },
  Laptops: { bg: 'linear-gradient(135deg,#1d3557,#457b9d)', path: 'M14 16h36v26H14z M8 48h48l-4 6H12z' },
  'Tablets & E-readers': { bg: 'linear-gradient(135deg,#5a3d2b,#b08968)', path: 'M18 8h28v48H18z M29 50h6' },
  Gaming: { bg: 'linear-gradient(135deg,#3d0c4e,#8e2a8f)', path: 'M16 24h32a10 10 0 0 1 10 10v6a8 8 0 0 1-14 5l-4-4H24l-4 4a8 8 0 0 1-14-5v-6a10 10 0 0 1 10-10z M22 34h8 M26 30v8' },
  'Home & Kitchen': { bg: 'linear-gradient(135deg,#7f4f24,#bc6c25)', path: 'M18 14h24v10H18z M22 24v22h16V24 M26 52h12' },
  'Smart Home': { bg: 'linear-gradient(135deg,#264653,#2a9d8f)', path: 'M32 8l22 20H42v22H22V28H10z M28 50V38h8v12' },
  Computers: { bg: 'linear-gradient(135deg,#22223b,#4a4e69)', path: 'M8 14h48v30H8z M24 52h16 M32 44v8' },
};

function artFor(deal) {
  const art = ART[deal.category] ?? ART.Computers;
  return `<svg viewBox="0 0 64 64" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${art.path}"/></svg>`;
}

function artStyle(deal) {
  return `background:${(ART[deal.category] ?? ART.Computers).bg}`;
}

function priceRow(deal) {
  return `<div class="price-row">
    <span class="price-now">${money(deal.price)}</span>
    <span class="price-was">${money(deal.was)}</span>
    <span class="price-save">Save ${money(savingOf(deal))}</span>
  </div>`;
}

function verdictLine(deal) {
  const v = verdictOf(deal);
  return `<div class="verdict ${v.key}">${v.label} · ${discountOf(deal)}% off</div>`;
}

export function dealCard(deal) {
  const watched = watchlist.has(deal.id);
  const compared = compare.has(deal.id);
  return `<article class="card">
    <div class="card-art" style="${artStyle(deal)}">
      <span class="off-badge">-${discountOf(deal)}%</span>
      ${deal.tag ? `<span class="tag-badge">${esc(deal.tag)}</span>` : ''}
      ${artFor(deal)}
    </div>
    <div class="card-body">
      <div class="card-store">${esc(deal.store)} · ${esc(deal.category)}</div>
      <h3 class="card-name"><a href="#/deal/${deal.id}">${esc(deal.name)}</a></h3>
      ${priceRow(deal)}
      ${verdictLine(deal)}
      <div class="card-meta">Checked ${CHECKED_AT}${deal.ends ? ` · ${esc(deal.ends)}` : ''}</div>
      <div class="card-actions">
        <a class="btn btn-primary" href="${esc(deal.url)}" target="_blank" rel="noopener">View at ${esc(deal.store)}</a>
        <button class="icon-btn ${watched ? 'on' : ''}" data-watch="${deal.id}" title="${watched ? 'Remove from watchlist' : 'Add to watchlist'}" aria-label="Toggle watchlist for ${esc(deal.name)}">★</button>
        <button class="icon-btn ${compared ? 'on' : ''}" data-compare="${deal.id}" title="${compared ? 'Remove from compare' : 'Add to compare (up to 3)'}" aria-label="Toggle compare for ${esc(deal.name)}">⇄</button>
      </div>
    </div>
  </article>`;
}

function pickCard(deal) {
  return `<article class="pick-card">
    <div class="pick-off">-${discountOf(deal)}%</div>
    <h3><a href="#/deal/${deal.id}">${esc(deal.name)}</a></h3>
    <p>${esc(deal.blurb)}</p>
    ${priceRow(deal)}
    <div class="card-meta" style="color:#e8cdb8">${esc(deal.store)} · checked ${CHECKED_AT}</div>
  </article>`;
}

function categoryChips() {
  const counts = new Map();
  for (const d of DEALS) counts.set(d.category, (counts.get(d.category) ?? 0) + 1);
  const all = `<button class="chip ${state.category === 'All' ? 'on' : ''}" data-category="All">All deals</button>`;
  const rest = CATEGORIES.map((c) =>
    `<button class="chip ${state.category === c ? 'on' : ''}" data-category="${esc(c)}">${esc(c)} <span class="chip-n">${counts.get(c) ?? 0}</span></button>`,
  ).join('');
  return all + rest;
}

export function homeView() {
  const stats = siteStats();
  const deals = visibleDeals();
  return `
  <section class="hero">
    <h1>Real Black Friday deals, checked by hand</h1>
    <p>Every deal here was found and price-checked on Black Friday itself: product, store, sale price, usual price and the time it was checked. No invented prices, no placeholder deals.</p>
    <div class="hero-stats">
      <div class="stat"><b>${stats.count}</b><span>Checked deals</span></div>
      <div class="stat"><b>${stats.stores}</b><span>Stores</span></div>
      <div class="stat"><b>-${stats.bestDiscount}%</b><span>Deepest cut</span></div>
      <div class="stat"><b>${money(stats.totalSaving)}</b><span>Total savings listed</span></div>
      <div class="stat"><b>${stats.realDeals}</b><span>Real / strong deals</span></div>
    </div>
  </section>

  <section class="top-picks" aria-label="Top picks">
    <h2>Top picks by discount</h2>
    <div class="picks-row">${topPicks(3).map(pickCard).join('')}</div>
  </section>

  <section class="toolbar" aria-label="Search and filters">
    <div class="toolbar-row">
      <div class="search-box">
        <input id="search" type="search" placeholder="Search products, brands, stores…" value="${esc(state.query)}" aria-label="Search deals">
      </div>
      <select id="sort" aria-label="Sort deals">
        <option value="discount" ${state.sort === 'discount' ? 'selected' : ''}>Biggest discount %</option>
        <option value="saving" ${state.sort === 'saving' ? 'selected' : ''}>Biggest saving $</option>
        <option value="priceAsc" ${state.sort === 'priceAsc' ? 'selected' : ''}>Price: low to high</option>
        <option value="priceDesc" ${state.sort === 'priceDesc' ? 'selected' : ''}>Price: high to low</option>
        <option value="name" ${state.sort === 'name' ? 'selected' : ''}>Name A–Z</option>
      </select>
      <button class="btn" id="reset-filters">Reset filters</button>
    </div>
    <div class="chips" role="group" aria-label="Categories">${categoryChips()}</div>
    <div class="filter-grid">
      <div>
        <label for="store-filter">Store</label>
        <select id="store-filter">
          <option value="All" ${state.store === 'All' ? 'selected' : ''}>All stores</option>
          ${STORES.map((s) => `<option value="${esc(s)}" ${state.store === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}
        </select>
      </div>
      <div>
        <label for="discount-range">Minimum discount: <span class="range-out" id="discount-out">${state.minDiscount}%</span></label>
        <input id="discount-range" type="range" min="0" max="70" step="5" value="${state.minDiscount}">
      </div>
      <div>
        <label for="price-range">Max price: <span class="range-out" id="price-out">${money(state.maxPrice)}</span></label>
        <input id="price-range" type="range" min="10" max="${MAX_PRICE}" step="10" value="${state.maxPrice}">
      </div>
    </div>
    <label class="toggle-line">
      <input id="real-only" type="checkbox" ${state.realOnly ? 'checked' : ''}>
      Only real deals (hide modest cuts under 20%)
    </label>
  </section>

  <div class="results-line">
    <h2>${state.category === 'All' ? 'All deals' : esc(state.category)}</h2>
    <span>${deals.length} of ${stats.count} deals · prices checked ${CHECKED_AT}</span>
  </div>
  ${deals.length
    ? `<section class="grid">${deals.map(dealCard).join('')}</section>`
    : `<div class="empty-note"><b>No deals match those filters.</b><br>Try a lower minimum discount or reset the filters.</div>`}
  `;
}

export function dealView(deal) {
  const v = verdictOf(deal);
  const watched = watchlist.has(deal.id);
  const compared = compare.has(deal.id);
  const similar = similarDeals(deal);
  return `
  <p><a href="#/">← All deals</a></p>
  <section class="detail">
    <div class="detail-art" style="${artStyle(deal)}">
      <span class="off-badge">-${discountOf(deal)}%</span>
      ${deal.tag ? `<span class="tag-badge">${esc(deal.tag)}</span>` : ''}
      ${artFor(deal)}
    </div>
    <div class="detail-main">
      <div class="card-store">${esc(deal.store)} · ${esc(deal.category)}</div>
      <h1>${esc(deal.name)}</h1>
      <div class="detail-price">
        <span class="price-now">${money(deal.price)}</span>
        <span class="price-was">${money(deal.was)}</span>
        <span class="price-save">You save ${money(savingOf(deal))} (${discountOf(deal)}%)</span>
      </div>
      <p>${esc(deal.blurb)}</p>
      <div class="spec-list">${deal.specs.map((s) => `<span class="spec">${esc(s)}</span>`).join('')}</div>
      <div class="verdict-box ${v.key === 'modest' ? 'modest' : ''}">
        <h3>Is it really a deal? ${v.label}</h3>
        <p>${esc(v.why)}</p>
      </div>
      <table class="fact-table">
        <tr><th>Store</th><td>${esc(deal.store)}</td></tr>
        <tr><th>Sale price</th><td>${money(deal.price)}</td></tr>
        <tr><th>Usual price</th><td>${money(deal.was)}</td></tr>
        <tr><th>Price checked</th><td>${CHECKED_AT}</td></tr>
        <tr><th>Checked against</th><td>${esc(deal.source)}</td></tr>
        ${deal.ends ? `<tr><th>Offer ends</th><td>${esc(deal.ends)}</td></tr>` : ''}
      </table>
      <div class="detail-actions">
        <a class="btn btn-primary" href="${esc(deal.url)}" target="_blank" rel="noopener">View this deal at ${esc(deal.store)}</a>
        <button class="btn" data-watch="${deal.id}">${watched ? '★ Watching' : '☆ Watch this deal'}</button>
        <button class="btn" data-compare="${deal.id}">${compared ? '⇄ In compare' : '⇄ Compare'}</button>
      </div>
      <p class="card-meta">Prices change fast on Black Friday. The store page shows the live price and stock.</p>
    </div>
  </section>
  ${similar.length ? `<section class="similar"><h2>More ${esc(deal.category)} deals</h2><div class="grid">${similar.map(dealCard).join('')}</div></section>` : ''}
  `;
}

export function watchlistView() {
  const deals = watchlist.deals();
  if (!deals.length) {
    return `<h1>Your watchlist</h1>
    <div class="empty-note"><b>Nothing watched yet.</b><br>Tap the star on any deal to keep it here, with its saving added up for you.</div>`;
  }
  const totalNow = deals.reduce((s, d) => s + d.price, 0);
  const totalSave = deals.reduce((s, d) => s + savingOf(d), 0);
  return `<h1>Your watchlist</h1>
  <div class="watch-summary">
    <div class="stat"><b>${deals.length}</b><span>Watched deals</span></div>
    <div class="stat"><b>${money(totalNow)}</b><span>Cost at sale prices</span></div>
    <div class="stat"><b>${money(totalSave)}</b><span>Total saving</span></div>
  </div>
  <section class="grid">${deals.map(dealCard).join('')}</section>`;
}

export function compareView() {
  const deals = compare.deals();
  if (deals.length < 2) {
    return `<h1>Compare deals</h1>
    <div class="empty-note"><b>Pick at least two deals to compare.</b><br>Use the ⇄ button on any deal card; you can compare up to three side by side.</div>
    ${deals.length ? `<section class="grid" style="margin-top:14px">${deals.map(dealCard).join('')}</section>` : ''}`;
  }
  const bestPrice = Math.min(...deals.map((d) => d.price));
  const bestPct = Math.max(...deals.map(discountOf));
  const bestSave = Math.max(...deals.map(savingOf));
  const row = (label, fn, bestFn) =>
    `<tr><th>${label}</th>${deals.map((d) => `<td class="${bestFn && bestFn(d) ? 'best' : ''}">${fn(d)}</td>`).join('')}</tr>`;
  return `<h1>Compare deals</h1>
  <table class="compare-table">
    <thead><tr><th></th>${deals.map((d) => `<th><a href="#/deal/${d.id}">${esc(d.name)}</a></th>`).join('')}</tr></thead>
    <tbody>
      ${row('Store', (d) => esc(d.store))}
      ${row('Category', (d) => esc(d.category))}
      ${row('Sale price', (d) => money(d.price), (d) => d.price === bestPrice)}
      ${row('Usual price', (d) => money(d.was))}
      ${row('Discount', (d) => `${discountOf(d)}%`, (d) => discountOf(d) === bestPct)}
      ${row('You save', (d) => money(savingOf(d)), (d) => savingOf(d) === bestSave)}
      ${row('Verdict', (d) => verdictOf(d).label)}
      ${row('Key specs', (d) => d.specs.map(esc).join(' · '))}
      ${row('Checked', () => CHECKED_AT)}
      ${row('Store link', (d) => `<a href="${esc(d.url)}" target="_blank" rel="noopener">View at ${esc(d.store)}</a>`)}
    </tbody>
  </table>
  <p class="card-meta">Green marks the best value in each row. Prices checked ${CHECKED_AT}; confirm the live price at the store.</p>`;
}

export function aboutView() {
  const stats = siteStats();
  return `<h1>How we check deals</h1>
  <p>DoorBuster lists ${stats.count} Black Friday and Cyber Monday deals that were found and price-checked on 27 November 2026 against the stores' own sale pages and established deals sources. Every deal shows its product, store, store link, sale price, usual price and the time the price was checked.</p>
  <div class="about-grid">
    <div class="about-card">
      <h3>Real prices only</h3>
      <ul>
        <li>Each price comes from the store or deals source named on the deal page.</li>
        <li>The usual price is the retailer's comparison price at check time.</li>
        <li>Nothing here is a placeholder: if a price was not shown by a source, the deal is not listed.</li>
      </ul>
    </div>
    <div class="about-card">
      <h3>The verdict signal</h3>
      <ul>
        <li><b>Real deal</b> — 55% or more off the usual price.</li>
        <li><b>Strong cut</b> — 35–54% off.</li>
        <li><b>Solid saving</b> — 20–34% off.</li>
        <li><b>Modest cut</b> — under 20% off; fine if you wanted it anyway.</li>
      </ul>
    </div>
    <div class="about-card">
      <h3>Before you buy</h3>
      <ul>
        <li>Black Friday prices move by the hour and stock runs out.</li>
        <li>Open the store link to confirm the live price, model and delivery terms.</li>
        <li>Compare the same product across stores — the compare view helps.</li>
      </ul>
    </div>
  </div>`;
}

export function notFoundView() {
  return `<div class="empty-note"><b>That page does not exist.</b><br><a href="#/">Back to all deals</a></div>`;
}
