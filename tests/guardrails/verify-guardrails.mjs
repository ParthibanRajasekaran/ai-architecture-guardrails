// Negative tests: for every forbidden rule, plant a violating file and prove
// dependency-cruiser fails and names that rule. If a rule is silently broken
// (bad regex, renamed folder, loosened config) this test fails instead of CI
// staying green by accident.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ROOT = process.cwd();
const PROBE = '__guardrail_probe__';

const probes = [
  {
    rule: 'no-controller-to-infrastructure',
    files: {
      [`src/controllers/${PROBE}.ts`]: `import { cache } from '../infrastructure/cache';\nexport const probe = cache.size;\n`,
    },
  },
  {
    rule: 'no-service-to-controller',
    files: {
      [`src/services/${PROBE}.ts`]: `import { PaymentController } from '../controllers/PaymentController';\nexport const probe = PaymentController;\n`,
    },
  },
  {
    rule: 'no-infrastructure-to-service',
    files: {
      [`src/infrastructure/${PROBE}.ts`]: `import { PaymentService } from '../services/PaymentService';\nexport const probe = PaymentService;\n`,
    },
  },
  {
    rule: 'no-infrastructure-to-controller',
    files: {
      [`src/infrastructure/${PROBE}.ts`]: `import { PaymentController } from '../controllers/PaymentController';\nexport const probe = PaymentController;\n`,
    },
  },
  {
    rule: 'no-circular',
    files: {
      [`src/services/${PROBE}A.ts`]: `import { b } from './${PROBE}B';\nexport const a = (): unknown => b;\n`,
      [`src/services/${PROBE}B.ts`]: `import { a } from './${PROBE}A';\nexport const b = (): unknown => a;\n`,
    },
  },
];

function cleanup() {
  for (const dir of ['controllers', 'services', 'infrastructure']) {
    const abs = path.join(ROOT, 'src', dir);
    if (!fs.existsSync(abs)) continue;
    for (const f of fs.readdirSync(abs)) {
      if (f.startsWith(PROBE)) fs.unlinkSync(path.join(abs, f));
    }
  }
}

function runDepcruise(env = {}) {
  try {
    execFileSync(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['depcruise', 'src', '--config', '.dependency-cruiser.js'], {
      cwd: ROOT,
      stdio: 'pipe',
      encoding: 'utf8',
      env: { ...process.env, ...env },
    });
    return { failed: false, output: '' };
  } catch (err) {
    return { failed: true, output: `${err.stdout || ''}\n${err.stderr || ''}` };
  }
}

let failures = 0;
cleanup(); // remove leftovers from an interrupted earlier run
try {
  for (const probe of probes) {
    cleanup();
    for (const [rel, content] of Object.entries(probe.files)) {
      fs.writeFileSync(path.join(ROOT, rel), content, 'utf8');
    }
    const { failed, output } = runDepcruise();
    if (!failed) {
      console.error(`FAIL ${probe.rule}: a planted violation did NOT fail the build. The rule may be broken or no longer match your folders.`);
      failures++;
    } else if (!output.includes(probe.rule)) {
      console.error(`FAIL ${probe.rule}: build failed, but not with the expected rule.\n${output}`);
      failures++;
    } else {
      console.log(`PASS ${probe.rule}`);
    }
  }
} finally {
  cleanup();
}

// Waiver behaviour: an active waiver exempts exactly one file from exactly one
// rule; an expired waiver stops applying so the violation fails again.
const waiverProbeFile = `src/controllers/${PROBE}.ts`;
const waiverProbeBody = `import { cache } from '../infrastructure/cache';\nexport const probe = cache.size;\n`;
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'guardrail-waivers-'));

function waiverRegister(name, { rule, file, expires }) {
  const registerPath = path.join(tmpDir, `${name}.yaml`);
  fs.writeFileSync(
    registerPath,
    `waivers:\n  - id: PROBE\n    rule: ${rule}\n    path: ${file}\n    owner: "@probe"\n    adr: docs/adr/ADR-009-controllers-use-services.md\n    reason: test\n    expires_on: "${expires}"\n`,
    'utf8'
  );
  return registerPath;
}

const future = new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10);
const waiverCases = [
  { name: 'active waiver exempts the waived file', expectFail: false, reg: { rule: 'no-controller-to-infrastructure', file: waiverProbeFile, expires: future } },
  { name: 'expired waiver no longer exempts', expectFail: true, reg: { rule: 'no-controller-to-infrastructure', file: waiverProbeFile, expires: '2000-01-01' } },
  { name: 'waiver for a different rule does not exempt', expectFail: true, reg: { rule: 'no-circular', file: waiverProbeFile, expires: future } },
  { name: 'waiver for a different file does not exempt', expectFail: true, reg: { rule: 'no-controller-to-infrastructure', file: 'src/controllers/PaymentController.ts', expires: future } },
];

try {
  for (const c of waiverCases) {
    cleanup();
    fs.writeFileSync(path.join(ROOT, waiverProbeFile), waiverProbeBody, 'utf8');
    const { failed } = runDepcruise({ WAIVERS_FILE: waiverRegister('case', c.reg) });
    if (failed === c.expectFail) {
      console.log(`PASS waivers: ${c.name}`);
    } else {
      console.error(`FAIL waivers: ${c.name} (build ${failed ? 'failed' : 'passed'}, expected ${c.expectFail ? 'fail' : 'pass'})`);
      failures++;
    }
  }
} finally {
  cleanup();
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

process.exit(failures > 0 ? 1 : 0);
