// DealCheck — render the deal list, the detail page and the compare page.
// One job: turn deals and filter state into HTML. No data is fetched here;
// everything rendered comes from data.js and the current hash route.

import { formatMoney, dealDiscountPct, dealSaving, dealVerdict, priceChecked } from "./verdict.js";
import { compareAcrossStores, compareForDeal } from "./compare.js";

const CATEGORY_MARK = {
  "Audio": "♪", "TV & Home Theater": "▣", "Smart Home": "⌂",
  "Kitchen": "◍", "Computing & Gaming": "▤", "Home & Tools": "⚒",
};

function esc(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function verdictChip(deal) {
  const v = dealVerdict(deal);
  const cls = "chip-" + v.label.toLowerCase().replace(/[^a-z]+/g, "-");
  return '<span class="verdict ' + cls + '">' + esc(v.label) + "</span>";
}

function categoryMark(category) {
  return CATEGORY_MARK[category] || "•";
}

// One deal card for the list. The whole card links to the detail page;
// the store link inside it goes to the store.
function dealCard(deal) {
  const pct = dealDiscountPct(deal);
  const saving = dealSaving(deal);
  const v = dealVerdict(deal);
  const was = pct > 0
    ? '<span class="was">was ' + formatMoney(deal.wasPrice) + "</span>"
    : '<span class="was was-none">no cut — full price</span>';
  return '<article class="card" data-id="' + deal.id + '">' +
    '<a class="card-main" href="#/deal/' + deal.id + '">' +
    '<div class="card-top"><span class="mark" aria-hidden="true">' + categoryMark(deal.category) + "</span>" +
    '<span class="card-cat">' + esc(deal.category) + "</span>" + verdictChip(deal) + "</div>" +
    '<h3 class="card-title">' + esc(deal.product) + "</h3>" +
    '<div class="card-prices"><span class="price">' + formatMoney(deal.price) + "</span>" + was +
    (pct > 0 ? '<span class="pct">−' + pct + "%</span>" : "") + "</div>" +
    (saving > 0 ? '<div class="save">You save ' + formatMoney(saving) + " at " + esc(deal.store) + "</div>"
      : '<div class="save save-none">No saving at ' + esc(deal.store) + "</div>") +
    '<div class="card-meta">Checked ' + priceChecked(deal) + " · " + esc(deal.source) + "</div>" +
    '<p class="card-evidence">' + esc(deal.evidence) + "</p>" +
    '<p class="card-blurb">' + esc(v.blurb) + "</p>" +
    "</a>" +
    '<a class="store-link" href="' + esc(deal.url) + '" target="_blank" rel="noopener">View at ' + esc(deal.store) + " ↗</a>" +
    "</article>";
}

function renderDealList(deals, shownCount, totalCount) {
  if (deals.length === 0) {
    return '<p class="empty">No deals match those filters. Clear the search or lower the minimum discount.</p>';
  }
  return '<p class="result-count">' + shownCount + " of " + totalCount + " deals</p>" +
    '<div class="grid">' + deals.map(dealCard).join("") + "</div>";
}

// Detail page for one deal: big prices, verdict + evidence, source, check
// time, store link, and the same product at other stores when it exists.
function renderDealDetail(deal, allDeals) {
  const pct = dealDiscountPct(deal);
  const saving = dealSaving(deal);
  const v = dealVerdict(deal);
  const others = compareForDeal(deal, allDeals);
  let compareHtml;
  if (others.length > 0) {
    compareHtml = '<section class="compare-block"><h2>Same product at other stores</h2>' +
      others.map((o) => '<div class="compare-row"><span>' + esc(o.store) + "</span><strong>" +
        formatMoney(o.price) + "</strong><span>" + (o.price > deal.price
          ? "+" + formatMoney(o.price - deal.price) + " more"
          : formatMoney(deal.price - o.price) + " less") + "</span>" +
        '<a href="' + esc(o.url) + '" target="_blank" rel="noopener">View ↗</a></div>').join("") +
      "</section>";
  } else {
    compareHtml = '<section class="compare-block"><h2>Same product at other stores</h2>' +
      "<p>No other store in this list carries this exact model, so this price stands alone here.</p></section>";
  }
  return '<article class="detail">' +
    '<p class="crumbs"><a href="#/">← All deals</a> · ' + esc(deal.category) + " · " + esc(deal.store) + "</p>" +
    '<div class="detail-head"><span class="mark big" aria-hidden="true">' + categoryMark(deal.category) + "</span>" +
    "<div><h2>" + esc(deal.product) + "</h2>" + verdictChip(deal) + "</div></div>" +
    '<div class="detail-prices"><span class="detail-price">' + formatMoney(deal.price) + "</span>" +
    (pct > 0
      ? '<span class="detail-was">was ' + formatMoney(deal.wasPrice) + '</span><span class="pct big">−' + pct + "%</span>"
      : '<span class="detail-was">full price — no discount</span>') + "</div>" +
    (saving > 0 ? '<p class="detail-save">You save ' + formatMoney(saving) + " versus the usual price.</p>"
      : '<p class="detail-save">There is no saving here — that is why this one is flagged.</p>') +
    '<p class="detail-blurb">' + esc(v.blurb) + "</p>" +
    '<section class="evidence-box"><h2>Why this verdict</h2><p>' + esc(deal.evidence) + "</p></section>" +
    '<dl class="facts">' +
    "<dt>Store</dt><dd>" + esc(deal.store) + "</dd>" +
    "<dt>Price checked</dt><dd>" + priceChecked(deal) + "</dd>" +
    "<dt>Source</dt><dd>" + esc(deal.source) + "</dd>" +
    "</dl>" +
    '<a class="store-link big" href="' + esc(deal.url) + '" target="_blank" rel="noopener">View this deal at ' + esc(deal.store) + " ↗</a>" +
    compareHtml +
    "</article>";
}

// Compare page: each product found at more than one store, cheapest first.
function renderComparePage(deals) {
  const groups = compareAcrossStores(deals);
  if (groups.length === 0) return '<p class="empty">No product was found at more than one store.</p>';
  return '<section class="compare-page"><h2>Same product, different stores</h2>' +
    '<p class="compare-intro">Two products in this list were found at more than one store. The cheapest listing wins — the gap is what you keep by checking.</p>' +
    groups.map((g) =>
      '<div class="compare-group"><h3>' + esc(g.title) + "</h3>" +
      g.members.map((m) =>
        '<div class="compare-row"><span>' + esc(m.store) + "</span><strong>" + formatMoney(m.price) + "</strong>" +
        '<span>' + (m.id === g.cheapest.id ? "cheapest" : "+" + formatMoney(m.price - g.cheapest.price)) + "</span>" +
        '<a href="#/deal/' + m.id + '">Details</a></div>').join("") +
      '<p class="compare-gap">Gap between stores: ' + formatMoney(g.gap) + ".</p></div>").join("") +
    "</section>";
}

export { esc, verdictChip, categoryMark, dealCard, renderDealList, renderDealDetail, renderComparePage };
