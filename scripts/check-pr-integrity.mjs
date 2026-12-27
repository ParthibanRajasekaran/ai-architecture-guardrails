// Agent-agnostic diff check: fails when a pull request ADDS an inline
// suppression or a focused/skipped test. Editor hooks only cover one tool;
// this covers Codex, Copilot, Cursor and humans because it reads the diff.
//
// Usage: node scripts/check-pr-integrity.mjs [baseRef]   (default: origin/main)
// A file can be exempted by an unexpired waiver with rule "no-inline-suppressions".
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { loadWaivers, isActive } = require('./lib/waivers.cjs');

// Fragments keep the literal markers out of this file's own added lines.
const marker = (...parts) => parts.join('');
const BANNED = [
  { re: new RegExp(marker('eslint', '-disable')), label: 'ESLint suppression' },
  { re: new RegExp(marker('@ts', '-ignore')), label: 'TypeScript suppression' },
  { re: new RegExp(marker('@ts', '-nocheck')), label: 'TypeScript suppression' },
  { re: new RegExp(marker('@ts', '-expect-error')), label: 'TypeScript suppression' },
  { re: new RegExp(marker('dependency-cruiser', '-disable')), label: 'dependency-cruiser suppression' },
  { re: new RegExp(`\\b(it|test|describe)\\.(${marker('on', 'ly')}|${marker('ski', 'p')})\\b`), label: 'focused or skipped test' },
];
const CODE = /\.(ts|tsx|js|jsx|mjs|cjs|mts|cts)$/;
const RULE = 'no-inline-suppressions';

const base = process.argv[2] || 'origin/main';
const git = (args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

const waived = new Set(
  loadWaivers().filter((w) => w.rule === RULE && w.path && isActive(w)).map((w) => w.path.replace(/^\.\//, ''))
);

const diff = git(['diff', '--unified=0', '--no-color', `${base}...HEAD`]);
const problems = [];
let file = null;
let line = 0;
for (const text of diff.split('\n')) {
  if (text.startsWith('+++ ')) {
    file = text.startsWith('+++ b/') ? text.slice(6) : null;
  } else if (text.startsWith('@@')) {
    line = Number(/\+(\d+)/.exec(text)?.[1] ?? 0) - 1;
  } else if (text.startsWith('+') && file) {
    line++;
    if (!CODE.test(file) || waived.has(file)) continue;
    for (const { re, label } of BANNED) {
      if (re.test(text)) problems.push(`${file}:${line}: added ${label}`);
    }
  }
}

if (problems.length > 0) {
  console.error('PR integrity check failed. Fix the root cause or add a time-boxed waiver (docs/adr/waivers.yaml):');
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log(`PR integrity check passed (diff against ${base}).`);
