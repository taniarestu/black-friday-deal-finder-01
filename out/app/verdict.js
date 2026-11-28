// DealCheck — verdict logic and price formatting.
// One job: turn a deal's two prices and its verdict label into the numbers
// and words the cards show. Every percentage is recomputed here from the
// two prices, never trusted from the data file alone.

const VERDICT_RANK = { "NEW LOW": 0, "STRONG DEAL": 1, "ROUTINE SALE": 2, "INFLATED-SKIP": 3 };

const VERDICT_BLURB = {
  "NEW LOW": "Lowest price we could verify — beats the recent low we found.",
  "STRONG DEAL": "A real cut off the usual price, checked on the store page.",
  "ROUTINE SALE": "A sale price, but one this store repeats often.",
  "INFLATED-SKIP": "Skip it — the old price never really applied, or there is no cut at all.",
};

function formatPrice(amount) {
  return formatMoney(amount);
}

function formatMoney(amount) {
  const parts = amount.toFixed(2).split(".");
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return "$" + parts.join(".");
}

// Recompute the discount from the two prices; returns 0 when there is no cut.
function dealDiscountPct(deal) {
  if (!deal.wasPrice || deal.wasPrice <= deal.price) return 0;
  return Math.round((deal.wasPrice - deal.price) / deal.wasPrice * 100);
}

function dealSaving(deal) {
  return Math.max(0, deal.wasPrice - deal.price);
}

// The verdict label as stored on the deal, plus the one-line reason for it.
function dealVerdict(deal) {
  return {
    label: deal.verdict,
    rank: VERDICT_RANK[deal.verdict] ?? 2,
    blurb: VERDICT_BLURB[deal.verdict] || "",
  };
}

// Short check stamp, e.g. "28 Nov 13:16 UTC".
function priceChecked(deal) {
  const d = new Date(deal.checkedAtUtc);
  const day = String(d.getUTCDate()).padStart(2, "0");
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return day + " " + months[d.getUTCMonth()] + " " + hh + ":" + mm + " UTC";
}

function checkedAt(deal) {
  return priceChecked(deal);
}

export { VERDICT_RANK, VERDICT_BLURB, formatPrice, formatMoney, dealDiscountPct, dealSaving, dealVerdict, priceChecked, checkedAt };
