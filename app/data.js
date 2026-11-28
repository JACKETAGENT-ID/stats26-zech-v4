// MENA in Numbers — the data behind the site.
//
// Every figure below comes from the World Bank's World Development Indicators
// (WDI), the IMF World Economic Outlook, or the ILO's modelled estimates as
// republished by the World Bank. Reference years are 2024 unless a note says
// otherwise. Values are rounded for readability; the exact published values
// and the checks run on them are listed on the Sources page (#/sources).
// A null means the source published no figure for that country and year —
// the site shows an em dash rather than inventing a number.

export const REGION_NAME = 'Middle East & North Africa';
export const REGION_SHORT = 'MENA';

// pop: millions, 2024. gdp: US$ billions, nominal, 2024. gdpPc: US$, 2024.
// growth: real GDP growth %, 2024. life: life expectancy at birth, years, 2024.
// unemp: unemployment % of labour force, ILO modelled, latest (2024/25).
// pppPc: GDP per capita at PPP, international $, 2024.
export const COUNTRIES = [
  { code: 'EGY', name: 'Egypt', capital: 'Cairo', pop: 116.5, gdp: 389.1, gdpPc: 3338, growth: 2.40, life: 71.8, unemp: 6.8, pppPc: 16798 },
  { code: 'IRN', name: 'Iran', capital: 'Tehran', pop: 91.6, gdp: 475.3, gdpPc: 5190, growth: 3.66, life: 77.7, unemp: null, pppPc: null, note: 'Life expectancy is the 2023 figure, the latest published.' },
  { code: 'TUR', name: 'Türkiye', capital: 'Ankara', pop: 85.5, gdp: 1359.1, gdpPc: 15893, growth: 3.33, life: 77.4, unemp: 8.5, pppPc: 36154 },
  { code: 'IRQ', name: 'Iraq', capital: 'Baghdad', pop: 46.0, gdp: 279.6, gdpPc: 6074, growth: -1.55, life: 72.4, unemp: 15.5, pppPc: null },
  { code: 'DZA', name: 'Algeria', capital: 'Algiers', pop: 46.8, gdp: 269.3, gdpPc: 5753, growth: 3.70, life: 76.5, unemp: 11.6, pppPc: 15502 },
  { code: 'MAR', name: 'Morocco', capital: 'Rabat', pop: 37.8, gdp: 160.6, gdpPc: 4225, growth: 3.79, life: 75.5, unemp: 9.0, pppPc: 10604 },
  { code: 'SAU', name: 'Saudi Arabia', capital: 'Riyadh', pop: 35.3, gdp: 1254.1, gdpPc: 35528, growth: 2.65, life: 79.0, unemp: 3.0, pppPc: 63194 },
  { code: 'TUN', name: 'Tunisia', capital: 'Tunis', pop: 12.3, gdp: 52.1, gdpPc: 4236, growth: 1.63, life: 76.7, unemp: null, pppPc: 14454 },
  { code: 'JOR', name: 'Jordan', capital: 'Amman', pop: 11.5, gdp: 53.4, gdpPc: 4655, growth: 2.49, life: 78.0, unemp: null, pppPc: 10909 },
  { code: 'ARE', name: 'United Arab Emirates', capital: 'Abu Dhabi', pop: 11.3, gdp: 552.3, gdpPc: 50274, growth: 3.99, life: 83.1, unemp: 2.2, pppPc: 69702 },
  { code: 'ISR', name: 'Israel', capital: 'Jerusalem', pop: 10.0, gdp: 542.3, gdpPc: 54217, growth: 0.95, life: 83.2, unemp: 3.5, pppPc: 47389 },
  { code: 'LBN', name: 'Lebanon', capital: 'Beirut', pop: 5.8, gdp: 28.3, gdpPc: 5282, growth: null, life: 77.9, unemp: null, pppPc: 11816, note: 'No GDP growth figure was published for 2024.' },
  { code: 'QAT', name: 'Qatar', capital: 'Doha', pop: 2.9, gdp: 216.3, gdpPc: 75685, growth: 3.11, life: 82.5, unemp: 0.1, pppPc: 111314 },
];

// Indicators shown on country pages and in the compare tool. `better` says
// which direction is "ahead" when two countries are compared; `fmt` is the
// key of the formatter in format.js terms (kept here so views stay dumb).
export const INDICATORS = [
  { key: 'pop', label: 'Population', unit: 'million people', source: 'World Bank WDI, 2024', better: 'high' },
  { key: 'gdp', label: 'GDP (nominal)', unit: 'US$ billion', source: 'World Bank WDI, 2024', better: 'high' },
  { key: 'gdpPc', label: 'GDP per capita', unit: 'US$', source: 'World Bank WDI, 2024', better: 'high' },
  { key: 'pppPc', label: 'GDP per capita (PPP)', unit: 'international $', source: 'World Bank WDI, 2024', better: 'high' },
  { key: 'growth', label: 'Real GDP growth', unit: '% per year', source: 'World Bank WDI, 2024', better: 'high' },
  { key: 'life', label: 'Life expectancy at birth', unit: 'years', source: 'World Bank WDI, 2024', better: 'high' },
  { key: 'unemp', label: 'Unemployment', unit: '% of labour force', source: 'ILO modelled estimate via World Bank WDI, latest', better: 'low' },
];

export function byCode(code) {
  return COUNTRIES.find((c) => c.code === code) || null;
}

export function regionTotal(key) {
  return COUNTRIES.reduce((sum, c) => sum + (c[key] ?? 0), 0);
}

export function regionAverage(key) {
  const vals = COUNTRIES.map((c) => c[key]).filter((v) => v !== null && v !== undefined);
  return vals.reduce((a, b) => a + b, 0) / vals.length;
}

export function rankOf(code, key, higherIsFirst = true) {
  const sorted = [...COUNTRIES]
    .filter((c) => c[key] !== null && c[key] !== undefined)
    .sort((a, b) => (higherIsFirst ? b[key] - a[key] : a[key] - b[key]));
  const i = sorted.findIndex((c) => c.code === code);
  return i === -1 ? null : i + 1;
}

export function leaders(key, n = 5, higherIsFirst = true) {
  return [...COUNTRIES]
    .filter((c) => c[key] !== null && c[key] !== undefined)
    .sort((a, b) => (higherIsFirst ? b[key] - a[key] : a[key] - b[key]))
    .slice(0, n);
}
