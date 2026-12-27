import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(import.meta.url);

const WAIVERS_PATH = path.resolve(process.cwd(), 'docs/adr/waivers.yaml');
const REQUIRED_FIELDS = ['id', 'rule', 'path', 'owner', 'adr', 'reason', 'expires_on'];
// A waiver is a time-boxed exception, not a permanent one. Cap how far out it can be.
const MAX_WAIVER_DAYS = 180;
const KNOWN_RULES = new Set(
  require(path.resolve(process.cwd(), '.dependency-cruiser.js')).forbidden.map((r) => r.name)
);

function parseWaivers(raw) {
  const lines = raw.split(/\r?\n/);
  const waivers = [];
  let current = null;

  for (const originalLine of lines) {
    const trimmed = originalLine.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    if (trimmed === 'waivers: []' || trimmed === 'waivers:') continue;

    if (trimmed.startsWith('- ')) {
      if (current) waivers.push(current);
      current = {};
      const rest = trimmed.slice(2).trim();
      const idx = rest.indexOf(':');
      if (idx > 0) {
        const key = rest.slice(0, idx).trim();
        const val = rest.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
        current[key] = val;
      }
      continue;
    }

    if (current) {
      const idx = trimmed.indexOf(':');
      if (idx > 0) {
        const key = trimmed.slice(0, idx).trim();
        const val = trimmed.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
        current[key] = val;
      }
    }
  }
  if (current) waivers.push(current);
  return waivers;
}

if (!fs.existsSync(WAIVERS_PATH)) {
  console.error(`Missing waiver register: ${WAIVERS_PATH}`);
  process.exit(1);
}

const raw = fs.readFileSync(WAIVERS_PATH, 'utf8');
const waivers = parseWaivers(raw);
const today = new Date().toISOString().slice(0, 10);
const errors = [];

const seen = new Set();
for (const w of waivers) {
  const label = w.id || '(missing id)';
  if (w.id && seen.has(w.id)) errors.push(`${label}: duplicate waiver id`);
  seen.add(w.id);
  for (const field of REQUIRED_FIELDS) {
    if (!w[field]) {
      errors.push(`${label}: missing required field "${field}"`);
    }
  }
  if (w.expires_on) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(w.expires_on)) {
      errors.push(`${label}: expires_on "${w.expires_on}" must be YYYY-MM-DD`);
    } else if (w.expires_on < today) {
      errors.push(`${label}: expired on ${w.expires_on} (today is ${today})`);
    } else {
      const days = (Date.parse(w.expires_on) - Date.parse(today)) / 86_400_000;
      if (days > MAX_WAIVER_DAYS) {
        errors.push(`${label}: expires_on ${w.expires_on} is more than ${MAX_WAIVER_DAYS} days away`);
      }
    }
  }
  if (w.rule && !KNOWN_RULES.has(w.rule)) {
    errors.push(`${label}: rule "${w.rule}" does not exist in .dependency-cruiser.js`);
  }
  if (w.path && !fs.existsSync(path.resolve(process.cwd(), w.path))) {
    errors.push(`${label}: path "${w.path}" does not exist (remove the waiver once the code is fixed)`);
  }
  if (w.adr && !fs.existsSync(path.resolve(process.cwd(), w.adr))) {
    errors.push(`${label}: linked ADR not found at "${w.adr}"`);
  }
}

if (errors.length > 0) {
  console.error('Waiver check failed:');
  for (const err of errors) console.error(`  - ${err}`);
  process.exit(1);
}

console.log(`Waiver check passed (${waivers.length} active waiver(s)).`);
