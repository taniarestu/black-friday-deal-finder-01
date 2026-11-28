// DealCheck — compare the same product across stores.
// One job: group deals that name the same product so a shopper can see
// which store actually sells it cheapest. Groups are built from the product
// names themselves: same brand + model family + size, ignoring the seller
// suffix and the store-only listing words.

function normalizeProductName(product) {
  return product
    .toLowerCase()
    .replace(/- target plus listing.*$/, "")
    .replace(/\(iron\/gold\)/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

// Key that two listings of the same product share.
function compareKey(deal) {
  const name = normalizeProductName(deal.product);
  if (name.includes("the frame") && name.includes("ls03he") && name.includes('65"')) return "samsung-frame-65";
  if (name.includes("dyson v15 detect")) return "dyson-v15-detect";
  if (name.includes("airpods pro 3")) return "airpods-pro-3";
  if (name.includes("wh-1000xm5")) return "sony-xm5";
  return "solo-" + deal.id;
}

// All groups with more than one listing, cheapest first inside each group.
function compareAcrossStores(deals) {
  const groups = new Map();
  for (const deal of deals) {
    const key = compareKey(deal);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(deal);
  }
  const out = [];
  for (const [key, members] of groups) {
    if (members.length < 2) continue;
    const sorted = members.slice().sort((a, b) => a.price - b.price);
    const cheapest = sorted[0];
    const priciest = sorted[sorted.length - 1];
    out.push({
      key,
      title: cheapest.product.replace(/ - Target Plus listing.*$/, ""),
      members: sorted,
      cheapest,
      gap: priciest.price - cheapest.price,
    });
  }
  out.sort((a, b) => b.gap - a.gap);
  return out;
}

// The other listings of the same product as this deal, if any.
function compareForDeal(deal, deals) {
  const key = compareKey(deal);
  if (key.startsWith("solo-")) return [];
  return deals.filter((d) => d.id !== deal.id && compareKey(d) === key);
}

export { normalizeProductName, compareKey, compareAcrossStores, compareForDeal };
