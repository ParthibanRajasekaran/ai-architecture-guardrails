// Negative tests: for every forbidden rule, plant a violating file and prove
// dependency-cruiser fails and names that rule. If a rule is silently broken
// (bad regex, renamed folder, loosened config) this test fails instead of CI
// staying green by accident.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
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

function runDepcruise() {
  try {
    execFileSync(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['depcruise', 'src', '--config', '.dependency-cruiser.js'], {
      cwd: ROOT,
      stdio: 'pipe',
      encoding: 'utf8',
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

process.exit(failures > 0 ? 1 : 0);
