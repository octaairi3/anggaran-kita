// AnggaranKita — entry for make.fun's "best household budget site" bounty (Node 22, standard
// library only). The site is this directory's app/ folder: plain static files a browser opens at
// app/index.html (ES modules, CSS, no build step), all content held in its own files — nothing it
// runs, styles or shows loads over the network. Six hash-routed pages in Indonesian, in Rupiah:
// dashboard (#/), budget (#/anggaran), transactions (#/transaksi), savings goals (#/tujuan),
// reports (#/laporan) and a 50/30/20 calculator (#/kalkulator), with realistic household figures
// stored in the browser. This program hands it in: it copies app/ and screenshots/ from beside
// this file to /output and writes /output/dossier.json, the summary the judge reads (the
// screenshots, the first load's files and bytes, and the source), with the vendored make.fun
// library. Leave vendor/makefun-frontend.ts as it is: the scorer requires dossier.json to be byte
// for byte what its own copy writes.
//
// Screenshots (screenshots/, first by name is the cover): 1-dasbor.jpg, 2-anggaran.jpg and
// 3-laporan.jpg are 1280 x 800 desktop captures, and 4-dasbor-phone.jpg is a 390 x 844 phone view
// of the dashboard; shots.json says which route and viewport each one shows. All four were taken
// from the live GitHub Pages site, in a real headless browser, with no console or network errors.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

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
