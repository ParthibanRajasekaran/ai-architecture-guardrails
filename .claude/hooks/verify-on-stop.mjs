// Claude Code Stop hook: do not let the agent finish while the fast guardrail
// checks fail. Exit 2 feeds the output back to the agent; the stop_hook_active
// flag prevents an endless loop when the agent cannot fix the failure.
import { execSync } from 'node:child_process';

let raw = '';
process.stdin.on('data', (chunk) => (raw += chunk));
process.stdin.on('end', () => {
  try {
    if (JSON.parse(raw).stop_hook_active) process.exit(0);
  } catch {
    // No or malformed payload: fall through and run the checks.
  }
  try {
    execSync('npm run typecheck && npm run test:architecture && npm run lint', { stdio: 'pipe' });
  } catch (err) {
    process.stderr.write(`${err.stdout || ''}${err.stderr || ''}`);
    process.exit(2);
  }
});
