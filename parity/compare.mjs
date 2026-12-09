// Pixel-diffs screenshots/baseline/*.png against screenshots/upgraded/*.png and writes
// screenshots/diff/<name>.png (baseline | upgraded | diff side by side) plus screenshots/report.md.
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';

const root = fileURLToPath(new URL('./screenshots', import.meta.url));
const outDir = join(root, 'diff');
mkdirSync(outDir, { recursive: true });

const pad = (img, w, h) => {
  const out = new PNG({ width: w, height: h });
  out.data.fill(255);
  PNG.bitblt(img, out, 0, 0, img.width, img.height, 0, 0);
  return out;
};

const rows = [];
const pngs = (side) => (existsSync(join(root, side)) ? readdirSync(join(root, side)).filter((f) => f.endsWith('.png')) : []);
for (const name of [...new Set([...pngs('baseline'), ...pngs('upgraded')])].sort()) {
  const upgradedPath = join(root, 'upgraded', name);
  if (!existsSync(join(root, 'baseline', name))) { rows.push(`| ${name} | missing in baseline | |`); continue; }
  if (!existsSync(upgradedPath)) { rows.push(`| ${name} | missing in upgraded | |`); continue; }
  const a = PNG.sync.read(readFileSync(join(root, 'baseline', name)));
  const b = PNG.sync.read(readFileSync(upgradedPath));
  const w = Math.max(a.width, b.width), h = Math.max(a.height, b.height);
  const pa = pad(a, w, h), pb = pad(b, w, h), diff = new PNG({ width: w, height: h });
  const changed = pixelmatch(pa.data, pb.data, diff.data, w, h, { threshold: 0.1 });
  const side = new PNG({ width: w * 3, height: h });
  [pa, pb, diff].forEach((img, i) => PNG.bitblt(img, side, 0, 0, w, h, i * w, 0));
  writeFileSync(join(outDir, name), PNG.sync.write(side));
  const pct = ((changed / (w * h)) * 100).toFixed(3);
  rows.push(`| ${name} | ${a.width}x${a.height} vs ${b.width}x${b.height} | ${changed} px (${pct}%) |`);
}

const report = ['| Page | Size (baseline vs upgraded) | Pixels different |', '|---|---|---|', ...rows].join('\n');
writeFileSync(join(root, 'report.md'), report + '\n');
console.log(report);
