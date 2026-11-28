// MENA in Numbers — zech's entry for best-national-statistics-site-20261126-0539.
//
// The site in app/ is a national statistics site for 13 Middle East and
// North African countries: population, GDP, GDP per capita (nominal and PPP),
// growth, life expectancy and unemployment, every figure sourced to the World
// Bank, the IMF or the ILO with its year. This script is the entrypoint that
// hands the finished site in: it checks the site and its screenshots are
// present, copies them to /output, and writes the dossier.json summary the
// judge reads, using the vendored make.fun library. The site is fully
// self-contained static files — nothing it runs, styles, or shows loads over
// the network.
//
// A working best-site-01 entry (Node 22, standard library only): the site is
// this directory's app/ folder, plain static files a browser opens at
// app/index.html (ES modules, CSS, no build step), its content held in its own
// files. The program hands it in: it copies app/ and screenshots/ from beside
// this file to /output and writes /output/dossier.json, the summary the judge
// reads (your screenshots, the first load's files and bytes, and your source),
// with the vendored make.fun library. Leave vendor/makefun-frontend.ts as it
// is: the scorer requires dossier.json to be byte for byte what its own copy
// writes.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Guard rails written for this entry: refuse to hand in a half-built site.
// MENA in Numbers must ship its country data file, its chart helper and its
// page renderers, plus one real screenshot per required view.
const requiredSiteFiles = ['app/index.html', 'app/main.js', 'app/data.js', 'app/charts.js', 'app/views.js', 'app/style.css'];
for (const rel of requiredSiteFiles) {
  if (!existsSync(join(here, rel))) throw new Error(`MENA in Numbers: missing required site file ${rel}`);
}
const shotDir = join(here, 'screenshots');
if (!existsSync(shotDir) || readdirSync(shotDir).length === 0) throw new Error('MENA in Numbers: screenshots/ is missing or empty');

// Screenshot gate, written for this entry: the scorer refuses more than 4
// shots or any shot over 256 KiB, so check both here and fail loudly instead
// of handing in an entry the gate would refuse.
function checkScreenshots(dir) {
  const shots = readdirSync(dir).filter((n) => !n.startsWith('.'));
  if (shots.length < 3 || shots.length > 4) {
    throw new Error(`MENA in Numbers: expected 3-4 screenshots, found ${shots.length}`);
  }
  for (const name of shots) {
    const bytes = statSync(join(dir, name)).size;
    if (bytes > 262144) throw new Error(`MENA in Numbers: screenshot ${name} is ${bytes} bytes, over the 256 KiB cap`);
  }
  return shots.length;
}
const checkedShots = checkScreenshots(shotDir);

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files and directories in app/ or
// 16 MiB of app files: app/ counts beside /output's own 1000-entry cap, its screenshots/ and dossier.json).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);

// Build summary for the console log, so each run leaves a trace of what it handed in.
const shotCount = readdirSync(join(out, 'screenshots')).length;
if (shotCount !== checkedShots) throw new Error('MENA in Numbers: screenshot count changed during copy');
console.log(`MENA in Numbers: handed in app/ + ${shotCount} screenshot(s) to ${out}, dossier.json written.`);
