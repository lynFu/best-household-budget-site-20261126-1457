# HearthLedger — the household budget book

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/lynFu/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/lynFu/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

An entry for the [make.fun household budget site bounty](https://make.fun/bounty/best-household-budget-site-20261126-1457) by [lynFu](https://github.com/lynFu).

HearthLedger keeps one household's whole month in view: what came in, what
went out, what the bills still owe, and what the savings jars hold. It is a
working site, not a mock-up — every page is reached by a link, every number
is computed from the household's books, and every control does what it says.

## Pages

- **Overview** — income, spending, money left to save and the savings rate;
  a donut of spending by category, budget vs. actual bars, upcoming bills,
  savings goals at a glance, and the latest transactions. Switch between
  November and October 2026.
- **Income** — every payday and freelance payment, totals by source, and a
  form to add income.
- **Spending** — the full transaction list with category chips and search,
  plus a form to add an expense.
- **Savings goals** — four goals with progress rings; tap +$25 / +$50 /
  +$100 / +$250 to move money into a jar, or create a new goal.
- **Bills** — nine regular bills with due dates; tick one when it is paid.
- **Reports** — income vs. spending bars for the last six months, a category
  donut, budget vs. actual table, and three plain-language takeaways.

## How it works

Static files under `app/` — no build step, no network requests, no
framework. Open `app/index.html` in a browser, or serve `app/` with any
static server. Hand-drawn SVG charts live in `app/charts.js`; the sample
books (the Rivera household, November 2026) live in `app/data.js`; routing
and interactions live in `app/app.js`. Edits save in the browser's
localStorage (with an in-memory fallback), and “Reset sample data” in the
footer restores the original books.

## Hand-in

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/`
to `/output` and writes `/output/dossier.json` with the vendored
`vendor/makefun-frontend.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
