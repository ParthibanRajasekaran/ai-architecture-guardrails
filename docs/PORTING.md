# Porting the guardrails to other stacks

The model is the same everywhere: write down the boundary, enforce it with a tool that reads the dependency graph, prove the rule still fails, and protect the config. Only the tool changes.

These are starting points. Check each tool's current documentation before relying on the syntax.

| Stack | Tool | Layer direction | Cycles | Unmatched code |
|---|---|---|---|---|
| TypeScript / JavaScript | [dependency-cruiser](https://github.com/sverweij/dependency-cruiser) | `forbidden` rules | `circular: true` | `orphan: true` |
| JVM | [ArchUnit](https://www.archunit.org/) | `layeredArchitecture()` | `slices().should().beFreeOfCycles()` | per-rule |
| Python | [import-linter](https://import-linter.readthedocs.io/) | `layers` contract | `independence` / `forbidden` contracts | root package |
| PHP | [Deptrac](https://github.com/deptrac/deptrac) | `ruleset` | reported as violations | `--fail-on-uncovered` |
| Go | [go-arch-lint](https://github.com/fe3dback/go-arch-lint) | `deps` per component | reported as violations | `commonComponents` |

## ArchUnit (JVM)

```java
@AnalyzeClasses(packages = "com.example")
class ArchitectureTest {
  @ArchTest
  static final ArchRule layers = layeredArchitecture().consideringOnlyDependenciesInLayers()
      .layer("Controllers").definedBy("..controllers..")
      .layer("Services").definedBy("..services..")
      .layer("Infrastructure").definedBy("..infrastructure..")
      .whereLayer("Controllers").mayNotBeAccessedByAnyLayer()
      .whereLayer("Services").mayOnlyBeAccessedByLayers("Controllers")
      .whereLayer("Infrastructure").mayOnlyBeAccessedByLayers("Services")
      .because("ADR-009: controllers -> services -> infrastructure");

  @ArchTest
  static final ArchRule noCycles = slices().matching("com.example.(*)..").should().beFreeOfCycles();
}
```

## import-linter (Python)

```ini
[importlinter]
root_package = app

[importlinter:contract:layers]
name = ADR-009 controllers -> services -> infrastructure
type = layers
layers =
    app.controllers
    app.services
    app.infrastructure
```

## Deptrac (PHP)

```yaml
deptrac:
  paths: [./src]
  layers:
    - name: Controller
      collectors: [{ type: directory, value: src/Controller/.* }]
    - name: Service
      collectors: [{ type: directory, value: src/Service/.* }]
    - name: Infrastructure
      collectors: [{ type: directory, value: src/Infrastructure/.* }]
  ruleset:
    Controller: [Service]
    Service: [Infrastructure]
    Infrastructure: ~
```

Run with `deptrac analyse --fail-on-uncovered` so new, unclassified code cannot slip past the rules.

## go-arch-lint (Go)

```yaml
version: 3
workdir: internal
components:
  controllers: { in: controllers }
  services: { in: services }
  infrastructure: { in: infrastructure }
deps:
  controllers: { mayDependOn: [services] }
  services: { mayDependOn: [infrastructure] }
  infrastructure: {}
```

Go's `internal/` directories already stop other modules importing your internals, which covers some of ADR-011 for free.

## What to port besides the rules

- **A negative test per rule.** Plant a violation, require a failure that names the rule. See `tests/guardrails/verify-guardrails.mjs`.
- **Actionable messages.** Put the ADR and the fix in the rule text (here, `err-long` output in dependency-cruiser).
- **The protection layer.** `CODEOWNERS`, a ruleset, pinned CI, a diff check for suppressions, and expiring waivers are tool-independent. Copy them as they are.
