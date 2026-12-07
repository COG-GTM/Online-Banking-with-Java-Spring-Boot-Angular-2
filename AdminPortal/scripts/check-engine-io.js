// Fails when any engine.io below the CVE-2026-137200 fix (6.6.12) is locked or installed.
'use strict';
const fs = require('fs');
const path = require('path');

const FIXED = [6, 6, 12];
const root = path.resolve(__dirname, '..');
const found = [];

function isVulnerable(version) {
  const parts = String(version).split(/[.-]/).slice(0, 3).map(Number);
  for (let i = 0; i < 3; i++) {
    if (parts[i] !== FIXED[i]) return !(parts[i] > FIXED[i]);
  }
  return false;
}

function walkLockV1(deps, trail) {
  Object.keys(deps || {}).forEach(name => {
    const dep = deps[name];
    if (name === 'engine.io') found.push({ where: 'package-lock.json ' + trail.concat(name).join(' > '), version: dep.version });
    walkLockV1(dep.dependencies, trail.concat(name));
  });
}

function walkNodeModules(dir) {
  if (!fs.existsSync(dir)) return;
  fs.readdirSync(dir).forEach(entry => {
    const full = path.join(dir, entry);
    if (entry.startsWith('@')) return walkNodeModules(full);
    if (entry === 'engine.io') {
      const pkg = JSON.parse(fs.readFileSync(path.join(full, 'package.json'), 'utf8'));
      found.push({ where: path.relative(root, full), version: pkg.version });
    }
    walkNodeModules(path.join(full, 'node_modules'));
  });
}

const lockPath = path.join(root, 'package-lock.json');
if (fs.existsSync(lockPath)) {
  const lock = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
  Object.keys(lock.packages || {}).forEach(key => {
    if (/(^|\/)node_modules\/engine\.io$/.test(key)) found.push({ where: 'package-lock.json ' + key, version: lock.packages[key].version });
  });
  if (!lock.packages) walkLockV1(lock.dependencies, []);
}
walkNodeModules(path.join(root, 'node_modules'));

const bad = found.filter(f => isVulnerable(f.version));
found.forEach(f => console.log((isVulnerable(f.version) ? 'VULNERABLE ' : 'ok         ') + f.version + '  ' + f.where));
if (bad.length) {
  console.error('engine.io < ' + FIXED.join('.') + ' found (CVE-2026-137200). Upgrade karma / socket.io so engine.io resolves to >= ' + FIXED.join('.') + '.');
  process.exit(1);
}
console.log('engine.io guard passed (>= ' + FIXED.join('.') + ')');
