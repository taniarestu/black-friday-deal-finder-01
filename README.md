[![make.fun](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/taniarestu/black-friday-deal-finder-01/rank.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/taniarestu/black-friday-deal-finder-01/reward.svg)](https://make.fun/c/black-friday-deal-finder-01)

# DealCheck — Black Friday 2026

A deal finder of **42 real Black Friday deals**, each price read from its
store's own product page on **28 Nov 2026**, across 4 stores
(Best Buy, Target, Walmart, Home Depot) and 6 categories
(Audio, TV & Home Theater, Smart Home, Kitchen, Computing & Gaming,
Home & Tools).

Every deal shows the product, store, sale price, usual price, discount,
a link to the product at that store, when the price was checked, and the
source it was read from — plus an honest verdict:

- **NEW LOW** (2) — the lowest verified price we found
- **STRONG DEAL** (36) — a real cut off the usual price
- **ROUTINE SALE** (1) — a sale price the store repeats often
- **INFLATED-SKIP** (3) — the old price never really applied, or there is
  no cut at all; we say to skip those

## What it does

- Search by product, store or category
- Filter by category, store and minimum discount; sort by biggest saving,
  best verdict, biggest % off, or lowest price
- A detail page per deal (hash route) with the evidence behind its verdict,
  the check time, the source, and the store link
- **Compare stores**: products found at more than one store, cheapest first,
  with the gap between stores
- Works on desktop and on a phone; static files only, no network requests,
  no framework, no external fonts or images

## Run it

```sh
# serve the site locally
python3 -m http.server 8000 --directory app
# then open http://127.0.0.1:8000/
```

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
node <kit>/cli/makefun.mjs check
```

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/`
into the output directory and writes `dossier.json` with `buildDossier`
from `vendor/makefun-frontend.ts`.

## License

MIT — see [LICENSE](LICENSE).
