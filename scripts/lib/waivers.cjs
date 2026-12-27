'use strict';
// Shared waiver loader. Used by check-waivers.mjs (validation) and by
// .dependency-cruiser.js (so an active waiver really exempts one file from one rule).
// The WAIVERS_FILE env var lets tests point at a temporary register.
const fs = require('node:fs');
const path = require('node:path');

function waiversPath() {
  return process.env.WAIVERS_FILE || path.resolve(process.cwd(), 'docs/adr/waivers.yaml');
}

// Minimal parser for the flat list-of-maps shape documented in waivers.yaml.
function parseWaivers(raw) {
  const waivers = [];
  let current = null;
  const setPair = (text) => {
    const idx = text.indexOf(':');
    if (idx > 0 && current) {
      current[text.slice(0, idx).trim()] = text.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
    }
  };
  for (const line of raw.split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith('#') || t === 'waivers: []' || t === 'waivers:') continue;
    if (t.startsWith('- ')) {
      if (current) waivers.push(current);
      current = {};
      setPair(t.slice(2).trim());
    } else {
      setPair(t);
    }
  }
  if (current) waivers.push(current);
  return waivers;
}

function loadWaivers() {
  const file = waiversPath();
  return fs.existsSync(file) ? parseWaivers(fs.readFileSync(file, 'utf8')) : [];
}

const today = () => new Date().toISOString().slice(0, 10);
const isActive = (w) => /^\d{4}-\d{2}-\d{2}$/.test(w.expires_on || '') && w.expires_on >= today();
const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Regex sources of files exempted from `ruleName` by an unexpired waiver. */
function waivedPathsFor(ruleName) {
  return loadWaivers()
    .filter((w) => w.rule === ruleName && w.path && isActive(w))
    .map((w) => `^${escapeRegExp(w.path.replace(/^\.\//, ''))}$`);
}

module.exports = { waiversPath, parseWaivers, loadWaivers, isActive, waivedPathsFor };
