// Doc freshness check: every relative file path that the instruction files
// mention must exist, so renames cannot silently rot what agents are told to read.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const FILES = ['AGENTS.md', 'CLAUDE.md', 'README.md', 'SECURITY.md', 'CONTRIBUTING.md', 'SUPPORT.md', 'CHANGELOG.md', 'architecture-intent.md', '.github/copilot-instructions.md'];
const DIRS = ['docs', '.claude/rules', '.claude/commands', '.agents/skills', '.cursor/rules'];

function collect(dir) {
  const abs = path.join(ROOT, dir);
  if (!fs.existsSync(abs)) return [];
  return fs.readdirSync(abs, { withFileTypes: true, recursive: true })
    .filter((e) => e.isFile() && /\.(md|mdc)$/.test(e.name))
    .map((e) => path.relative(ROOT, path.join(e.parentPath, e.name)));
}

const files = [...FILES.filter((f) => fs.existsSync(path.join(ROOT, f))), ...DIRS.flatMap(collect)];
// Backticked tokens that look like repo paths, and relative markdown link targets.
const TOKEN = /`([\w.@/-]+\.(?:md|mdc|js|cjs|mjs|ts|json|ya?ml|sh|toml)|[\w.@-]+(?:\/[\w.@-]+)*\/)`/g;
const LINK = /\]\(([^)#\s]+)(?:#[^)]*)?\)/g;
// Paths that are intentionally illustrative or created by the reader.
const IGNORE = [/^internal\/$/, /^\.env/, /^platform\//, /^packages\//, /^\.claude\/settings\.local/, /^ADR-/, /^src\/controllers\/Legacy/, /^\.agents\/skills\/<?name/];

const missing = [];
for (const file of files) {
  const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const targets = new Set();
  for (const m of text.matchAll(TOKEN)) targets.add({ raw: m[1], fromRoot: true });
  for (const m of text.matchAll(LINK)) if (!/^[a-z]+:/i.test(m[1])) targets.add({ raw: m[1], fromRoot: false });
  for (const { raw, fromRoot } of targets) {
    if (IGNORE.some((re) => re.test(raw)) || /[*<>]/.test(raw)) continue;
    const candidates = fromRoot
      ? [path.join(ROOT, raw), path.resolve(path.dirname(path.join(ROOT, file)), raw)]
      : [path.resolve(path.dirname(path.join(ROOT, file)), raw)];
    if (!candidates.some((c) => fs.existsSync(c))) missing.push(`${file}: "${raw}" does not exist`);
  }
}

if (missing.length > 0) {
  console.error('Doc link check failed:');
  for (const m of [...new Set(missing)]) console.error(`  - ${m}`);
  process.exit(1);
}
console.log(`Doc link check passed (${files.length} files).`);
