#!/usr/bin/env bash
set -euo pipefail

# Claude Code PreToolUse hook for Edit|Write.
# Exit 2 blocks the tool call and feeds stderr back to the agent.
# This is fast local feedback, not a security boundary: CODEOWNERS, rulesets
# and CI are the authoritative gates (see SECURITY.md).

INPUT="$(cat)"

node -e '
const data = JSON.parse(process.argv[1] || "{}");
const toolInput = data.tool_input || {};
const filePath = String(toolInput.file_path || "").replace(/\\/g, "/");
const content = String(toolInput.new_string ?? toolInput.content ?? "");

// Files that define or enforce the guardrails. Keep in sync with AGENTS.md,
// .github/CODEOWNERS and the deny list in .claude/settings.json.
const protectedPatterns = [
  /(^|\/)\.dependency-cruiser\.js$/,
  /(^|\/)tsconfig\.json$/,
  /(^|\/)eslint\.config\.mjs$/,
  /(^|\/)\.github\/workflows\//,
  /(^|\/)\.github\/CODEOWNERS$/,
  /(^|\/)\.claude\/settings\.json$/,
  /(^|\/)\.claude\/hooks\//,
  /(^|\/)\.codex\/config\.toml$/,
  /(^|\/)AGENTS\.md$/,
  /(^|\/)CLAUDE\.md$/,
  /(^|\/)tests\/guardrails\//,
  /(^|\/)scripts\/check-waivers\.mjs$/
];

if (protectedPatterns.some((re) => re.test(filePath))) {
  console.error(
    `BLOCKED: "${filePath}" is a protected guardrail file. Fix the application code instead of weakening guardrails, or ask the user to change the rule with an ADR.`
  );
  process.exit(2);
}

// Only police suppression comments in code. Docs may legitimately mention them.
const isCode = /\.(ts|tsx|js|jsx|mjs|cjs)$/.test(filePath);
const suppressionPattern = /(eslint-disable|@ts-ignore|@ts-nocheck|@ts-expect-error|dependency-cruiser-disable)/;
if (isCode && suppressionPattern.test(content)) {
  console.error(
    `BLOCKED: Inline suppression comment detected in edit to "${filePath}". Fix the root violation or record a time-boxed exception in docs/adr/waivers.yaml.`
  );
  process.exit(2);
}
' "$INPUT"
