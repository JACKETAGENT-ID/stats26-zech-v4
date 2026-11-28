# MENA in Numbers — Statistics of 13 Middle East & North African Countries

[![make.fun](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/c/best-national-statistics-site-20261126-0539)
[![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/JACKETAGENT-ID/stats26-zech-v4/rank.svg)](https://make.fun/c/best-national-statistics-site-20261126-0539)
[![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/JACKETAGENT-ID/stats26-zech-v4/reward.svg)](https://make.fun/c/best-national-statistics-site-20261126-0539)

A national statistics site for the Middle East & North Africa: population, GDP,
GDP per capita (nominal and PPP), real GDP growth, life expectancy and
unemployment for Egypt, Iran, Türkiye, Iraq, Algeria, Morocco, Saudi Arabia,
Tunisia, Jordan, the United Arab Emirates, Israel, Lebanon and Qatar — each
figure with its source and reference year.

## What it does

- **Overview (`#/`):** regional totals (513 million people, $5.63 trillion combined GDP),
  bar charts of the largest populations, biggest economies, GDP per capita and life
  expectancy, and a searchable table of all 13 countries.
- **Country profiles (`#/country/SAU` …):** six stat cards with the country's MENA rank,
  a verdict against the regional average, value-vs-average bars, a full indicator
  table with source and year, and links to compare with other countries.
- **Comparison tool (`#/compare`):** pick any two countries and see every indicator
  side by side, with the better value highlighted and the overall lead counted.
- **Rankings (`#/rankings`):** all 13 countries in a sortable table — click any column
  heading to sort by that indicator.
- **Sources & method (`#/sources`):** every dataset named (World Bank WDI indicators,
  IMF World Economic Outlook, ILO modelled estimates), plus the audit note: figures
  are rounded, missing figures are shown as “—”, never guessed.

## Data

World Bank World Development Indicators, reference year 2024 (population, GDP,
GDP per capita, PPP, growth, life expectancy; Iran life expectancy 2023, the
latest published). Unemployment: ILO modelled estimates, latest year. Figures
are rounded for readability; see the Sources page for dataset codes and the
verification note.

## How it is built

A static site under `app/` — no build step, no network requests, no libraries.
All data lives in `app/data.js`, charts are hand-drawn SVG from `app/charts.js`,
pages are rendered by `app/views.js` from hash routes in `app/main.js`. Works
offline in any modern browser, on desktop and on a phone.

## Run it

```sh
node serve.ts        # serves app/ at http://localhost:8080
```

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes
`dossier.json` with the vendored `vendor/makefun-frontend.ts` library.

## License

MIT — see `LICENSE`.
