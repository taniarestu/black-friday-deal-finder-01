// DealCheck — search, filter and sort.
// One job: take the full deal list plus the current filter state and return
// the deals to show, in the order the shopper asked for.

import { dealDiscountPct, dealSaving, dealVerdict } from "./verdict.js";

const CATEGORIES = ["Audio", "TV & Home Theater", "Smart Home", "Kitchen", "Computing & Gaming", "Home & Tools"];
const STORES = ["Best Buy", "Target", "Walmart", "Home Depot"];

function defaultFilterState() {
  return { query: "", category: "All", store: "All", minDiscount: 0, sort: "saving" };
}

function matchQuery(deal, query) {
  if (!query) return true;
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return (deal.product + " " + deal.store + " " + deal.category).toLowerCase().includes(q);
}

function applyFilters(deals, state) {
  return deals.filter((deal) => {
    if (state.category !== "All" && deal.category !== state.category) return false;
    if (state.store !== "All" && deal.store !== state.store) return false;
    if (dealDiscountPct(deal) < state.minDiscount) return false;
    return matchQuery(deal, state.query);
  });
}

function sortDeals(deals, sort) {
  const list = deals.slice();
  if (sort === "saving") {
    list.sort((a, b) => dealSaving(b) - dealSaving(a) || dealDiscountPct(b) - dealDiscountPct(a));
  } else if (sort === "verdict") {
    list.sort((a, b) => dealVerdict(a).rank - dealVerdict(b).rank || dealDiscountPct(b) - dealDiscountPct(a));
  } else if (sort === "price") {
    list.sort((a, b) => a.price - b.price);
  } else if (sort === "discount") {
    list.sort((a, b) => dealDiscountPct(b) - dealDiscountPct(a) || dealSaving(b) - dealSaving(a));
  }
  return list;
}

function filterAndSortDeals(deals, state) {
  return sortDeals(applyFilters(deals, state), state.sort);
}

// Count deals per category / store for the filter chips.
function countBy(deals, key) {
  const counts = {};
  for (const deal of deals) counts[deal[key]] = (counts[deal[key]] || 0) + 1;
  return counts;
}

export { CATEGORIES, STORES, defaultFilterState, matchQuery, applyFilters, sortDeals, filterAndSortDeals, countBy };
