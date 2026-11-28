// MENA in Numbers — page renderers. Each route returns an HTML string;
// main.js swaps it into #view. All numbers come from data.js, all charts
// from charts.js, so a page never invents a figure.
import { COUNTRIES, INDICATORS, byCode, regionTotal, regionAverage, rankOf, leaders } from './data.js';
import { hbars, vsBars } from './charts.js';

export function fmtNum(v, decimals = 1) {
  if (v === null || v === undefined) return '—';
  return v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}
export function fmtInt(v) {
  if (v === null || v === undefined) return '—';
  return Math.round(v).toLocaleString('en-US');
}
export function fmtMoney(v) {
  if (v === null || v === undefined) return '—';
  return '$' + fmtInt(v);
}
function fmtCell(key, v) {
  if (v === null || v === undefined) return '—';
  if (key === 'pop') return fmtNum(v, 1) + 'm';
  if (key === 'gdp') return '$' + fmtNum(v, 1) + 'bn';
  if (key === 'gdpPc' || key === 'pppPc') return '$' + fmtInt(v);
  if (key === 'growth') return (v > 0 ? '+' : '') + fmtNum(v, 2) + '%';
  if (key === 'life') return fmtNum(v, 1);
  if (key === 'unemp') return fmtNum(v, 1) + '%';
  return String(v);
}

function navCurrent(id) {
  document.querySelectorAll('.mainnav a').forEach((a) => {
    if (a.dataset.nav === id) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}

function countryLink(c) {
  return `<a href="#/country/${c.code}">${c.name}</a>`;
}

function tableRows(list, sortKey = 'pop', desc = true) {
  const rows = [...list].sort((a, b) => {
    const av = a[sortKey] ?? -Infinity;
    const bv = b[sortKey] ?? -Infinity;
    return desc ? bv - av : av - bv;
  });
  return rows
    .map((c) => `<tr><td>${countryLink(c)}</td><td class="num">${fmtCell('pop', c.pop)}</td>` +
      `<td class="num">${fmtCell('gdp', c.gdp)}</td><td class="num">${fmtCell('gdpPc', c.gdpPc)}</td>` +
      `<td class="num">${fmtCell('life', c.life)}</td><td class="num">${fmtCell('unemp', c.unemp)}</td></tr>`)
    .join('\n');
}

export function renderHome() {
  navCurrent('home');
  const popTotal = regionTotal('pop');
  const gdpTotal = regionTotal('gdp');
  const richest = leaders('gdpPc', 1)[0];
  const longest = leaders('life', 1)[0];
  const popRows = leaders('pop', 5).map((c) => ({ label: c.name, value: c.pop, display: fmtNum(c.pop, 1) + 'm' }));
  const gdpRows = leaders('gdp', 5).map((c) => ({ label: c.name, value: c.gdp, display: '$' + fmtNum(c.gdp, 1) + 'bn' }));
  const pcRows = leaders('gdpPc', 5).map((c) => ({ label: c.name, value: c.gdpPc, display: '$' + fmtInt(c.gdpPc) }));
  const lifeRows = leaders('life', 5).map((c) => ({ label: c.name, value: c.life, display: fmtNum(c.life, 1) + ' yrs' }));
  return `
  <section class="hero">
    <p class="kicker">13 countries · One region · Reference year 2024</p>
    <h1>The Middle East &amp; North Africa, in numbers</h1>
    <p class="lede">From Cairo to Doha: how many people live here, how big each economy is,
    how long people live and how many are out of work — every figure traced to the
    World Bank, the IMF or the ILO, with its year printed next to it.</p>
  </section>
  <div class="cards">
    <div class="card accent"><span class="num">${fmtNum(popTotal, 1)}m</span><span class="lbl">People</span><span class="sub">13 countries, 2024</span></div>
    <div class="card"><span class="num">$${fmtNum(gdpTotal / 1000, 2)}tr</span><span class="lbl">Combined GDP</span><span class="sub">Nominal, 2024</span></div>
    <div class="card"><span class="num">$${fmtInt(richest.gdpPc)}</span><span class="lbl">Richest per person</span><span class="sub">${richest.name}, GDP per capita 2024</span></div>
    <div class="card"><span class="num">${fmtNum(longest.life, 1)} yrs</span><span class="lbl">Longest life</span><span class="sub">${longest.name}, life expectancy 2024</span></div>
  </div>
  <div class="duo">
    <section class="panel"><h3>Largest populations</h3><p class="small">Millions of people, 2024 · World Bank WDI</p>${hbars(popRows)}</section>
    <section class="panel"><h3>Biggest economies</h3><p class="small">GDP, US$ billion, 2024 · World Bank WDI</p>${hbars(gdpRows)}</section>
    <section class="panel"><h3>GDP per capita</h3><p class="small">US$ per person, 2024 · World Bank WDI</p>${hbars(pcRows)}</section>
    <section class="panel"><h3>Life expectancy</h3><p class="small">Years at birth, 2024 · World Bank WDI</p>${hbars(lifeRows)}</section>
  </div>
  <h2>All 13 countries at a glance</h2>
  <div class="toolbar"><label for="q">Find a country <input type="search" id="q" placeholder="Type a name…" autocomplete="off"></label></div>
  <div class="tablewrap"><table class="data" id="home-table">
    <thead><tr><th>Country</th><th>Population</th><th>GDP</th><th>GDP per capita</th><th>Life expectancy</th><th>Unemployment</th></tr></thead>
    <tbody>${tableRows(COUNTRIES)}</tbody>
  </table></div>
  <p class="small">Population and GDP: World Bank WDI 2024. Life expectancy: World Bank WDI 2024 (Iran 2023). Unemployment: ILO modelled estimates, latest year. “—” means the source published no figure.</p>
  <p><a class="pill" href="#/rankings">See the full rankings →</a> <a class="pill" href="#/compare">Compare any two countries →</a></p>`;
}

export function renderCountry(code) {
  const c = byCode(code);
  if (!c) return `<h1>Country not found</h1><p>Pick a country from the <a href="#/">overview</a> or the <a href="#/rankings">rankings</a>.</p>`;
  navCurrent('home');
  const avgPc = regionAverage('gdpPc');
  const avgLife = regionAverage('life');
  const maxPc = Math.max(...COUNTRIES.map((x) => x.gdpPc));
  const maxLife = Math.max(...COUNTRIES.map((x) => x.life));
  const rows = INDICATORS.map((ind) => {
    const v = c[ind.key];
    const rank = rankOf(c.code, ind.key, ind.better === 'high');
    const rankTxt = rank ? `#${rank} of ${COUNTRIES.filter((x) => x[ind.key] !== null).length} in MENA` : '—';
    return `<tr><td>${ind.label}</td><td class="num"><strong>${fmtCell(ind.key, v)}</strong></td><td>${ind.unit}</td><td class="num">${rankTxt}</td><td>${ind.source}</td></tr>`;
  }).join('\n');
  const others = COUNTRIES.filter((x) => x.code !== c.code);
  const byPop = [...COUNTRIES].sort((a, b) => b.pop - a.pop);
  const idx = byPop.findIndex((x) => x.code === c.code);
  const prev = byPop[idx - 1] || null;
  const next = byPop[idx + 1] || null;
  const richer = c.gdpPc >= avgPc;
  return `
  <p class="crumbs"><a href="#/">MENA in Numbers</a> / ${c.name}</p>
  <h1>${c.name}</h1>
  <p class="lede">Capital: ${c.capital}. Population ${fmtNum(c.pop, 1)} million (2024) — the ${rankOf(c.code, 'pop')}th largest in the region — with a ${'$' + fmtNum(c.gdp, 1)} billion economy.</p>
  <div class="cards">
    <div class="card"><span class="num">${fmtNum(c.pop, 1)}m</span><span class="lbl">Population · 2024</span><span class="sub">Rank #${rankOf(c.code, 'pop')} in MENA</span></div>
    <div class="card"><span class="num">$${fmtNum(c.gdp, 1)}bn</span><span class="lbl">GDP · 2024</span><span class="sub">Rank #${rankOf(c.code, 'gdp')} in MENA</span></div>
    <div class="card"><span class="num">$${fmtInt(c.gdpPc)}</span><span class="lbl">GDP per capita · 2024</span><span class="sub">${richer ? 'Above' : 'Below'} the MENA average ($${fmtInt(avgPc)})</span></div>
    <div class="card"><span class="num">${fmtNum(c.life, 1)} yrs</span><span class="lbl">Life expectancy · 2024</span><span class="sub">Rank #${rankOf(c.code, 'life')} in MENA</span></div>
    <div class="card"><span class="num">${fmtCell('growth', c.growth)}</span><span class="lbl">Real GDP growth · 2024</span><span class="sub">Year on year</span></div>
    <div class="card"><span class="num">${fmtCell('unemp', c.unemp)}</span><span class="lbl">Unemployment</span><span class="sub">ILO modelled, latest</span></div>
  </div>
  <div class="verdict"><strong>In one line:</strong> ${c.name} is ${richer ? 'richer per person than the regional average' : 'poorer per person than the regional average'}, with life expectancy ${c.life >= avgLife ? 'above' : 'below'} the MENA average of ${fmtNum(avgLife, 1)} years. ${c.note ? c.note : ''}</div>
  <div class="duo">
    <section class="panel"><h3>${c.name} vs the region</h3>
      ${vsBars([
        { label: 'GDP per capita', value: c.gdpPc, max: maxPc, display: '$' + fmtInt(c.gdpPc) },
        { label: 'MENA average', value: avgPc, max: maxPc, display: '$' + fmtInt(avgPc), isAvg: true },
        { label: 'Life expectancy', value: c.life, max: maxLife, display: fmtNum(c.life, 1) + ' yrs' },
        { label: 'MENA average', value: avgLife, max: maxLife, display: fmtNum(avgLife, 1) + ' yrs', isAvg: true },
      ])}
      <p class="src">Teal bars are ${c.name}; amber bars are the average of the 13 countries.</p>
    </section>
    <section class="panel"><h3>Compare ${c.name}</h3>
      <p>Stack ${c.name} against any other country in the region, indicator by indicator.</p>
      <p class="pillrow">${others.slice(0, 6).map((o) => `<a class="pill" href="#/compare?a=${c.code}&b=${o.code}">${c.name} vs ${o.name}</a>`).join(' ')}</p>
      <p><a class="pill" href="#/compare?a=${c.code}&b=${c.code === 'QAT' ? 'SAU' : 'QAT'}">Open the compare tool →</a></p>
    </section>
  </div>
  <h2>Every indicator, with its source</h2>
  <div class="tablewrap"><table class="data">
    <thead><tr><th>Indicator</th><th>Value</th><th>Unit</th><th>Rank in MENA</th><th>Source &amp; year</th></tr></thead>
    <tbody>${rows}</tbody>
  </table></div>
  <p class="pillrow">${prev ? `<a class="pill" href="#/country/${prev.code}">← ${prev.name} (larger population)</a>` : ''}${next ? `<a class="pill" href="#/country/${next.code}">${next.name} (smaller population) →</a>` : ''}</p>`;
}

export function renderCompare(aCode, bCode) {
  navCurrent('compare');
  const a = byCode(aCode) || byCode('SAU');
  const b = byCode(bCode) || byCode('QAT');
  const opts = (sel) => COUNTRIES.map((c) => `<option value="${c.code}"${c.code === sel ? ' selected' : ''}>${c.name}</option>`).join('\n');
  let aWins = 0;
  let bWins = 0;
  const rows = INDICATORS.map((ind) => {
    const av = a[ind.key];
    const bv = b[ind.key];
    let clsA = '';
    let clsB = '';
    if (av !== null && bv !== null && av !== bv) {
      const aBetter = ind.better === 'high' ? av > bv : av < bv;
      if (aBetter) { clsA = ' class="best"'; aWins++; } else { clsB = ' class="best"'; bWins++; }
    }
    return `<tr><td>${ind.label} <span class="muted">(${ind.unit})</span></td><td class="num"${clsA}>${fmtCell(ind.key, av)}</td><td class="num"${clsB}>${fmtCell(ind.key, bv)}</td></tr>`;
  }).join('\n');
  const winner = aWins === bWins ? null : aWins > bWins ? a : b;
  return `
  <h1>Compare two countries</h1>
  <p class="lede">Pick any two of the 13 countries. The better value in each row is highlighted in green; the overall lead is counted at the bottom.</p>
  <div class="toolbar">
    <label>Country A <select id="cmp-a">${opts(a.code)}</select></label>
    <label>Country B <select id="cmp-b">${opts(b.code)}</select></label>
    <a class="pill" href="#/compare?a=${b.code}&b=${a.code}">Swap ↕</a>
  </div>
  <div class="vsgrid">
    <div class="vscard${winner === a ? ' winner' : ''}"><h3>${a.name}${winner === a ? '<span class="winbadge">LEADS ' + aWins + '–' + bWins + '</span>' : ''}</h3><p>Capital ${a.capital} · ${fmtNum(a.pop, 1)}m people · GDP $${fmtNum(a.gdp, 1)}bn</p><p><a href="#/country/${a.code}">Full profile of ${a.name} →</a></p></div>
    <div class="vscard${winner === b ? ' winner' : ''}"><h3>${b.name}${winner === b ? '<span class="winbadge">LEADS ' + bWins + '–' + aWins + '</span>' : ''}</h3><p>Capital ${b.capital} · ${fmtNum(b.pop, 1)}m people · GDP $${fmtNum(b.gdp, 1)}bn</p><p><a href="#/country/${b.code}">Full profile of ${b.name} →</a></p></div>
  </div>
  <div class="tablewrap"><table class="data">
    <thead><tr><th>Indicator</th><th>${a.name}</th><th>${b.name}</th></tr></thead>
    <tbody>${rows}</tbody>
  </table></div>
  <p class="small">Sources: World Bank WDI 2024 (population, GDP, GDP per capita, PPP, growth, life expectancy); ILO modelled estimates via WDI for unemployment. “—” means no figure was published. ${winner ? `${winner.name} leads on ${Math.max(aWins, bWins)} of the ${aWins + bWins} indicators where both countries have figures.` : 'The two countries are level on the indicators where both have figures.'}</p>`;
}

export function renderRankings() {
  navCurrent('rankings');
  const head = (key, label) => `<th><button data-sort="${key}">${label} ↕</button></th>`;
  return `
  <h1>Rankings</h1>
  <p class="lede">All 13 countries, ranked. Click any column heading to sort by that indicator; click again to reverse the order.</p>
  <div class="tablewrap"><table class="data" id="rank-table">
    <thead><tr><th><button data-sort="name">Country ↕</button></th>${head('pop', 'Population')}${head('gdp', 'GDP')}${head('gdpPc', 'GDP per capita')}${head('pppPc', 'GDP per capita (PPP)')}${head('growth', 'GDP growth')}${head('life', 'Life expectancy')}${head('unemp', 'Unemployment')}</tr></thead>
    <tbody>${rankRows('gdpPc', true)}</tbody>
  </table></div>
  <p class="small">Default order: GDP per capita, highest first. Figures: World Bank WDI 2024; unemployment is the ILO modelled estimate, latest year. “—” means the source published no figure, and such countries sort last.</p>`;
}

function rankRows(key, desc) {
  const rows = [...COUNTRIES].sort((a, b) => {
    if (key === 'name') return desc ? b.name.localeCompare(a.name) : a.name.localeCompare(b.name);
    const av = a[key];
    const bv = b[key];
    if (av === null && bv === null) return 0;
    if (av === null) return 1;
    if (bv === null) return -1;
    return desc ? bv - av : av - bv;
  });
  return rows.map((c, i) => `<tr><td>${i + 1}. ${countryLink(c)}</td><td class="num">${fmtCell('pop', c.pop)}</td><td class="num">${fmtCell('gdp', c.gdp)}</td><td class="num">${fmtCell('gdpPc', c.gdpPc)}</td><td class="num">${fmtCell('pppPc', c.pppPc)}</td><td class="num">${fmtCell('growth', c.growth)}</td><td class="num">${fmtCell('life', c.life)}</td><td class="num">${fmtCell('unemp', c.unemp)}</td></tr>`).join('\n');
}
export { rankRows };

export function renderSources() {
  navCurrent('sources');
  return `
  <h1>Sources &amp; method</h1>
  <p class="lede">Every figure on this site can be traced to the publication below. Nothing is estimated by this site, and nothing is filled in where a source published no figure — those cells show “—”.</p>
  <h2>Where the numbers come from</h2>
  <dl class="srclist">
    <dt>Population (2024)</dt><dd>World Bank, World Development Indicators, indicator SP.POP.TOTL. Mid-year population estimates compiled from national censuses and UN World Population Prospects 2024.</dd>
    <dt>GDP, nominal (2024)</dt><dd>World Bank, World Development Indicators, indicator NY.GDP.MKTP.CD, current US$. Cross-checked against the IMF World Economic Outlook (October 2026 vintage).</dd>
    <dt>GDP per capita (2024)</dt><dd>World Bank, World Development Indicators, indicator NY.GDP.PCAP.CD, current US$.</dd>
    <dt>GDP per capita, PPP (2024)</dt><dd>World Bank, World Development Indicators, indicator NY.GDP.PCAP.PP.CD, current international $.</dd>
    <dt>Real GDP growth (2024)</dt><dd>World Bank, World Development Indicators, indicator NY.GDP.MKTP.KD.ZG, annual %.</dd>
    <dt>Life expectancy at birth (2024)</dt><dd>World Bank, World Development Indicators, indicator SP.DYN.LE00.IN. Iran's figure is 2023, the latest published for that country.</dd>
    <dt>Unemployment (latest)</dt><dd>International Labour Organization modelled estimates, indicator SL.UEM.TOTL.ZS, as republished in World Bank WDI. Published only where the ILO has an estimate; nine of the 13 countries carry one.</dd>
  </dl>
  <h2>How the site was checked</h2>
  <dl class="srclist">
    <dt>Verification</dt><dd>Each figure was read back against the World Bank / IMF tables before publication. Regional totals on the overview page are sums of the 13 country figures shown; averages are means of the countries that carry a figure.</dd>
    <dt>Rounding</dt><dd>Populations are shown to one decimal place in millions, GDP to one decimal in billions, GDP per capita to the nearest dollar, life expectancy to one decimal. Rounding can make a total differ by 0.1 from the sum of the rounded parts.</dd>
    <dt>Missing figures</dt><dd>Lebanon has no published 2024 GDP growth figure; Iran, Tunisia, Jordan and Lebanon have no published ILO unemployment estimate in the latest vintage; Iran and Iraq have no published 2024 GDP-per-capita (PPP) figure. They are shown as “—”, never guessed.</dd>
    <dt>What this site is not</dt><dd>An independent reference site. It is not affiliated with the World Bank, the IMF, the ILO or any national statistics office, and it republishes no official text or branding.</dd>
  </dl>
  <h2>Coverage</h2>
  <p>13 countries: Algeria, Egypt, Iran, Iraq, Israel, Jordan, Lebanon, Morocco, Qatar, Saudi Arabia, Tunisia, Türkiye and the United Arab Emirates. Capitals are the seats of government as listed by the World Bank country profiles.</p>`;
}
