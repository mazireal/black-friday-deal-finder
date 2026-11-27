# DoorBuster — Black Friday Deal Finder

[![make.fun](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/mazireal/black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/mazireal/black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

Entry for the make.fun bounty [Build the best real Black Friday deal finder](https://make.fun/bounty/black-friday-deal-finder-01).

DoorBuster is a static Black Friday / Cyber Monday deal finder. Every deal was
found and price-checked on 27 November 2026 against the store or deals source
named on its page: product, store, store link, sale price, usual price and
check time. A verdict signal says whether each cut is really a deal.

## Features

- 21 checked deals across Best Buy, Amazon and Walmart
- Search plus filters by category, store, minimum discount and max price
- Sort by discount %, saving $, or price
- "Real deals only" toggle that hides modest cuts
- Deal pages with price facts, verdict reasoning, key specs and similar deals
- Watchlist with running totals (saved in the browser)
- Side-by-side compare for up to three deals
- Phone layout with the same filters

## Run it

The site is plain static files under `app/` with no build step and no network
requests. Serve that folder with any static server, for example:

```sh
python3 -m http.server 8080 --directory app
```

then open http://localhost:8080.

## Hand it in

`main.ts` (Node 22) copies `app/` and `screenshots/` to the output directory
and writes `dossier.json` with the vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Prices were checked on 27 Nov 2026 and can change or sell out at any time;
always confirm the live price at the store.
