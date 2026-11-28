// MENA in Numbers — hash router and page wiring. No framework: the router
// reads location.hash, asks views.js for the page's HTML, swaps it into
// #view, then wires that page's live controls (search, sorting, selects).
import { renderHome, renderCountry, renderCompare, renderRankings, renderSources, rankRows } from './views.js';
import { COUNTRIES } from './data.js';

const view = document.getElementById('view');

function parseHash() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [pathPart, queryPart] = raw.split('?');
  const parts = pathPart.split('/').filter(Boolean);
  const query = new URLSearchParams(queryPart || '');
  return { parts, query };
}

function route() {
  const { parts, query } = parseHash();
  let html = '';
  if (parts.length === 0) html = renderHome();
  else if (parts[0] === 'country' && parts[1]) html = renderCountry(parts[1].toUpperCase());
  else if (parts[0] === 'compare') html = renderCompare(query.get('a'), query.get('b'));
  else if (parts[0] === 'rankings') html = renderRankings();
  else if (parts[0] === 'sources') html = renderSources();
  else html = renderHome();
  view.innerHTML = html;
  window.scrollTo(0, 0);
  wirePage(parts, query);
}

function wirePage(parts, query) {
  // Overview: live country filter.
  const q = document.getElementById('q');
  if (q) {
    q.addEventListener('input', () => {
      const needle = q.value.trim().toLowerCase();
      document.querySelectorAll('#home-table tbody tr').forEach((tr) => {
        tr.style.display = tr.textContent.toLowerCase().includes(needle) ? '' : 'none';
      });
    });
  }
  // Rankings: click a heading to sort; a second click reverses.
  const rankTable = document.getElementById('rank-table');
  if (rankTable) {
    let sortKey = 'gdpPc';
    let desc = true;
    rankTable.querySelectorAll('button[data-sort]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.sort;
        if (key === sortKey) desc = !desc;
        else { sortKey = key; desc = key === 'name' ? false : true; }
        rankTable.querySelector('tbody').innerHTML = rankRows(sortKey, desc);
      });
    });
  }
  // Compare: changing a select reloads the page with the new pair.
  const selA = document.getElementById('cmp-a');
  const selB = document.getElementById('cmp-b');
  if (selA && selB) {
    const go = () => {
      location.hash = `#/compare?a=${selA.value}&b=${selB.value}`;
    };
    selA.addEventListener('change', go);
    selB.addEventListener('change', go);
  }
}

window.addEventListener('hashchange', route);
route();
