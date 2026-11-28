// DealCheck — bootstrap and event wiring.
// One job: read the hash route, keep the filter state, and re-render.
// Routes: #/ (list) · #/deal/<id> (detail) · #/compare (store comparison).
// List state also lives in the hash query, e.g. #/?cat=Audio&sort=saving,
// so a link opens the list exactly as the shopper left it.

import { DEALS } from "./data.js";
import { CATEGORIES, STORES, defaultFilterState, filterAndSortDeals, countBy } from "./filters.js";
import { renderDealList, renderDealDetail, renderComparePage } from "./views.js";

const state = defaultFilterState();
const storeCounts = countBy(DEALS, "store");
const categoryCounts = countBy(DEALS, "category");

function el(id) { return document.getElementById(id); }

function readStateFromHash() {
  const hash = location.hash || "#/";
  const qIndex = hash.indexOf("?");
  if (qIndex === -1) return;
  const params = new URLSearchParams(hash.slice(qIndex + 1));
  const cat = params.get("cat");
  if (cat && (cat === "All" || CATEGORIES.includes(cat))) state.category = cat;
  const store = params.get("store");
  if (store && (store === "All" || STORES.includes(store))) state.store = store;
  const min = parseInt(params.get("min") || "0", 10);
  if (!Number.isNaN(min)) state.minDiscount = min;
  const sort = params.get("sort");
  if (sort && ["saving", "verdict", "price", "discount"].includes(sort)) state.sort = sort;
  const query = params.get("q");
  if (query !== null) state.query = query;
}

function writeStateToHash() {
  const params = new URLSearchParams();
  if (state.category !== "All") params.set("cat", state.category);
  if (state.store !== "All") params.set("store", state.store);
  if (state.minDiscount > 0) params.set("min", String(state.minDiscount));
  if (state.sort !== "saving") params.set("sort", state.sort);
  if (state.query) params.set("q", state.query);
  const qs = params.toString();
  const next = "#/" + (qs ? "?" + qs : "");
  if (location.hash !== next) history.replaceState(null, "", next);
}

function syncControls() {
  el("search").value = state.query;
  el("filter-category").value = state.category;
  el("filter-store").value = state.store;
  el("filter-discount").value = String(state.minDiscount);
  el("sort").value = state.sort;
}

function renderMasthead() {
  const totalSaving = DEALS.reduce((sum, d) => sum + Math.max(0, d.wasPrice - d.price), 0);
  const newLows = DEALS.filter((d) => d.verdict === "NEW LOW").length;
  const skips = DEALS.filter((d) => d.verdict === "INFLATED-SKIP").length;
  el("masthead-numbers").innerHTML =
    "<strong>" + DEALS.length + " verified deals</strong> · " +
    "<strong>" + STORES.length + " stores</strong> · " +
    "<strong>" + CATEGORIES.length + " categories</strong> · " +
    "all checked 28 Nov 2026";
  el("masthead-stats").innerHTML =
    "<span><strong>$" + Math.round(totalSaving).toLocaleString("en-US") + "</strong> total savings on this page</span>" +
    "<span><strong>" + newLows + "</strong> new lows</span>" +
    "<span><strong>" + skips + "</strong> inflated prices flagged — skip those</span>";
}

function render() {
  readStateFromHash();
  const hash = location.hash || "#/";
  const main = el("view");
  if (hash.startsWith("#/deal/")) {
    const id = hash.slice("#/deal/".length).split("?")[0];
    const deal = DEALS.find((d) => d.id === id);
    main.innerHTML = deal ? renderDealDetail(deal, DEALS)
      : '<p class="empty">That deal is not in this list. <a href="#/">Back to all deals</a>.</p>';
    document.title = deal ? deal.product + " — DealCheck" : "DealCheck — Black Friday 2026";
    return;
  }
  if (hash.startsWith("#/compare")) {
    main.innerHTML = renderComparePage(DEALS);
    document.title = "Compare stores — DealCheck";
    return;
  }
  syncControls();
  const shown = filterAndSortDeals(DEALS, state);
  main.innerHTML = renderDealList(shown, shown.length, DEALS.length);
  document.title = "DealCheck — Black Friday 2026";
}

function fillSelect(select, options, counts) {
  for (const option of options) {
    const opt = document.createElement("option");
    opt.value = option;
    opt.textContent = option === "All" ? "All (" + DEALS.length + ")" : option + " (" + (counts[option] || 0) + ")";
    select.appendChild(opt);
  }
}

function wireEvents() {
  fillSelect(el("filter-category"), ["All"].concat(CATEGORIES), categoryCounts);
  fillSelect(el("filter-store"), ["All"].concat(STORES), storeCounts);
  el("search").addEventListener("input", (e) => { state.query = e.target.value; writeStateToHash(); render(); });
  el("filter-category").addEventListener("change", (e) => { state.category = e.target.value; writeStateToHash(); render(); });
  el("filter-store").addEventListener("change", (e) => { state.store = e.target.value; writeStateToHash(); render(); });
  el("filter-discount").addEventListener("change", (e) => { state.minDiscount = parseInt(e.target.value, 10) || 0; writeStateToHash(); render(); });
  el("sort").addEventListener("change", (e) => { state.sort = e.target.value; writeStateToHash(); render(); });
  el("clear-filters").addEventListener("click", () => {
    Object.assign(state, defaultFilterState());
    writeStateToHash(); render();
  });
  window.addEventListener("hashchange", render);
}

renderMasthead();
wireEvents();
render();
