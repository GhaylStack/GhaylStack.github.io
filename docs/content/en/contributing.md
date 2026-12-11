---
title: "Contribute to GhaylStack"
description: "Prepare a focused contribution with the source references and validation a reviewer needs."
section: "reference"
order: 3
---

## Start from a focused problem

Describe the person affected, the action they are trying to complete and the observable result. Check existing modules before adding another abstraction or dependency. A useful issue or pull request distinguishes a defect, a feature request and a documentation correction.

For a bug, include the source version, affected client or API, reproduction steps, expected behavior and actual behavior. Use synthetic data. Keep credentials, customer records and private diagnostic material out of screenshots, logs and commits. Suspected vulnerabilities follow the repository's private reporting guidance.

## Work on the correct repository

Application changes belong in `GhaylStack/ghaylstack`. This documentation portal is maintained in `GhaylStack/GhaylStack.github.io`. Verify that you are editing the repository containing the intended artifact.

For a focused source change, create a branch in your working copy:

```sh
git switch -c fix/catalog-reference
```

Use a name appropriate to the change. Keep unrelated refactoring and formatting out of the diff so the reviewer can connect each change to the problem. If adding a feature, follow [add a feature](add-feature.md); if introducing a bounded context, read [add a module](add-module.md).

## Preserve the platform's boundaries

Use module contracts for cross-module dependencies. Keep tenant membership, permission checks and organizational scope explicit. A UI restriction does not replace API authorization. New behavior should reuse the existing reporting, files, notifications or job infrastructure when those services fit.

Preserve copyright and third-party notices. Dependency changes need a review of package versions, lockfiles and relevant notices, rather than a package update alone. Changes to schema or runtime settings should include their deployment impact.

## Validate the affected behavior

| Change | Evidence to provide |
| --- | --- |
| API or database | Relevant tests, access scope and migration behavior |
| Web | Client build/lint, affected E2E cases, Arabic/English and narrow layout checks |
| Mobile | Tests, typecheck/lint, named platform and actual device or simulator |
| Documentation | Correct commands, working links and matching language coverage |
| Template or dependencies | Generated-project checks, lockfile changes and license impact |

For a Catalog source change, a starting set is:

```sh
dotnet test src/Tests/Catalog.Tests -c Release
dotnet test src/Tests/Architecture.Tests -c Release
```

For Dashboard changes:

```sh
npm --prefix clients/dashboard run build
npm --prefix clients/dashboard run lint
npm --prefix clients/dashboard run test:e2e
```

Use [testing](testing.md) for dependencies and broader gates. Record what ran and its result; do not label skipped or blocked checks as passed.

## Make the review reproducible

Explain why the change is needed, what behavior changes, how it was verified and any migration or rollback requirements. Include representative screenshots for visible changes and state the locale, theme and viewport.

Documentation should reference actual paths in the relevant source revision and distinguish source-checkout commands from generated-project names. When changing template contents, maintainers regenerate and review the explicit distribution manifest after staging intended source changes; avoid packaging unrelated local files.

A contribution is ready when another developer can reproduce the problem, inspect the fix and understand its evidence without reconstructing your entire session.

## Sources

[Contribution policy](https://github.com/GhaylStack/ghaylstack/blob/fa7b60f88571e04b3d927e082e794dcb8246dfe3/.github/CONTRIBUTING.md), [development workflow](https://github.com/GhaylStack/ghaylstack/blob/fa7b60f88571e04b3d927e082e794dcb8246dfe3/DEVELOPMENT.md), [security reporting](https://github.com/GhaylStack/ghaylstack/blob/fa7b60f88571e04b3d927e082e794dcb8246dfe3/SECURITY.md), [template manifest generator](https://github.com/GhaylStack/ghaylstack/blob/fa7b60f88571e04b3d927e082e794dcb8246dfe3/templates/manifest.py) and [third-party notices](https://github.com/GhaylStack/ghaylstack/blob/fa7b60f88571e04b3d927e082e794dcb8246dfe3/THIRD-PARTY-NOTICES.md).
