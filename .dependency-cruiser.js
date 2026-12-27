/**
 * Architecture invariants enforced by dependency-cruiser.
 * Every rule names the ADR it protects and gives an actionable fix message
 * so humans and AI coding agents can self-correct from CI/tool output.
 *
 * Avoid global `options.doNotFollow` for legacy exemptions-it hides entire
 * subtrees from all rules. Scope exceptions to individual rules or waivers.
 */
const { waivedPathsFor } = require('./scripts/lib/waivers.cjs');

// Active (unexpired) waivers in docs/adr/waivers.yaml exempt one file from one
// rule. Expired waivers stop applying, so the violation fails the build again.
const withWaivers = (rule) => {
  const waived = waivedPathsFor(rule.name);
  return waived.length === 0 ? rule : { ...rule, from: { ...rule.from, pathNot: [...(rule.from.pathNot || []), ...waived] } };
};

const rules = [
  {
    name: 'no-controller-to-infrastructure',
    comment:
      'ADR-009: Controllers must call application services only, never infrastructure directly. Move this access into a service in src/services/ and call the service method from the controller.',
    severity: 'error',
    from: { path: '^src/controllers' },
    to: { path: '^src/infrastructure' },
  },
  {
    name: 'no-service-to-controller',
    comment:
      'ADR-009: Services must not depend on controllers. Keep dependency direction strictly controllers -> services -> infrastructure; extract shared types if needed.',
    severity: 'error',
    from: { path: '^src/services' },
    to: { path: '^src/controllers' },
  },
  {
    name: 'no-infrastructure-to-service',
    comment:
      'ADR-009: Infrastructure modules must not depend on application services. Invert the dependency or pass data/callbacks in from the service.',
    severity: 'error',
    from: { path: '^src/infrastructure' },
    to: { path: '^src/services' },
  },
  {
    name: 'no-infrastructure-to-controller',
    comment:
      'ADR-009: Infrastructure modules must not depend on controllers. Keep infrastructure leaf-level with zero upward dependencies.',
    severity: 'error',
    from: { path: '^src/infrastructure' },
    to: { path: '^src/controllers' },
  },
  {
    name: 'no-circular',
    comment:
      'ADR-003: No circular runtime dependencies between modules. Extract the shared contract/type into a separate module or invert one dependency.',
    severity: 'error',
    from: {},
    to: {
      circular: true,
      viaOnly: {
        dependencyTypesNot: ['type-only'],
      },
    },
  },
  {
    name: 'no-orphans',
    comment:
      'Keep src/ free of unused modules (note: run dependency-cruiser on full src/, not only changed files). Wire the module into an entrypoint/service or remove it.',
    severity: 'warn',
    from: {
      orphan: true,
      path: '^src/',
      pathNot: [
        '(^|/)\\.[^/]+\\.(js|cjs|mjs|ts|json)$',
        '\\.d\\.ts$',
        '(^|/)tsconfig\\.json$',
        '^src/controllers/',
      ],
    },
    to: {},
  },
];

module.exports = {
  forbidden: rules.map(withWaivers),
  options: {
    doNotFollow: { path: 'node_modules' },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'tsconfig.json' },
  },
};
