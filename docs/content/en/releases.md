---
title: "Releases and upgrades"
description: "Identify the documented versions, interpret validation evidence and plan changes to an existing installation."
section: "reference"
order: 2
---

## Publication status — December 5, 2026

The latest **published** GhaylStack and StarterKit remain **v1.0.1**, with the separate **CLI v1.0.0**. The **v1.0.2 candidate is being prepared** with Windows one-command startup, Docker Desktop PATH detection, optional local Vite HTTPS and Caddy deployment for real domains. **There is no published v1.0.2 GitHub release or NuGet package yet**. Check [PR #7](https://github.com/GhaylStack/ghaylstack/pull/7) and its CI jobs. Do not treat a version value in development source as proof of publication.

## Identify the version you are using

These guides were checked against source revision `0c3f240225453a945dd9dab3c43df26d3a7fab2f`. The version of the CLI is independent of the application and template version.

| Component | Version recorded by this source |
| --- | --- |
| Application/server | 1.0.1 |
| `GhaylStack.NET.StarterKit` | 1.0.1 |
| `GhaylStack.CLI` | 1.0.0 |
| .NET SDK selection | 11.0.100 with latest patch roll-forward |
| EF Core | 11.0.0 |
| Aspire packages | 17.0.0 |
| Bundled PostgreSQL recipe | 18.7 |

Use the source files and the package version you actually installed when diagnosing an issue. A generated application can retain an earlier template even after you update your global CLI.

## Understand the stable scope

The release scope covers the server, Admin, Dashboard and the project template. The optional mobile client is experimental. The recorded earlier Android acceptance used an x86_64 emulator; it is not a claim of physical-device acceptance for the current release.

The release checks include mobile automated tests and Android/iOS bundle exports. Physical devices, the iOS simulator and closed-app remote push delivery require their own validation. See [Android](mobile-android.md) and [iOS](mobile-ios.md) for distinct setup paths.

PDF printing requires a supported sandboxed Chromium environment. The private worker is an experimental deployment option, and its AWS deployment is unverified. These constraints belong to the installation decision, not only the release announcement.

## Read evidence with its revision

The source README records 3,118 passing tests for tested commit `e2710247697f8425a13eaedbea7a0e473847f769` and links the corresponding jobs. Its 641 web E2E tests use mocked API responses; a separate archive run checks generated-project startup and real sign-in.

Those are recorded results for that run, not a guarantee that every later revision or deployment has passed them. Review the linked jobs, commit and environment rather than carrying a count forward without evidence. Follow [testing](testing.md) and [CI](ci.md) to validate your changes.

## Update tooling deliberately

```sh
g info
dotnet tool update --global GhaylStack.CLI --version 1.0.0
dotnet new install GhaylStack.NET.StarterKit@1.0.1
```

These commands inspect or select the documented tooling versions. `g update` instead requests the latest tool and template available at the time it runs. Neither method merges changes into a previously generated application's source files or database.

For an existing application, compare the relevant source changes, preserve your business features and update dependencies as a coherent change. Generate a disposable fresh project when you need to inspect the new template's output.

## Upgrade an installation with recovery in mind

Record the old and new revision, image tags, settings, schema changes and required manual actions. Test on an isolated copy of representative data. Preserve existing Terraform registry, region and image settings unless you intentionally migrate them; the changelog calls out changes to those defaults.

Back up and test restore, run DbMigrator before deploying the matching API, then verify sign-in, tenant permissions, files, mail and reports. Retain a recovery point and account for writes made after cutover. Reverting an image does not automatically reverse a database migration.

## Sources

[Changelog](https://github.com/GhaylStack/ghaylstack/blob/0c3f240225453a945dd9dab3c43df26d3a7fab2f/CHANGELOG.md), [version properties](https://github.com/GhaylStack/ghaylstack/blob/0c3f240225453a945dd9dab3c43df26d3a7fab2f/src/Directory.Build.props), [template package](https://github.com/GhaylStack/ghaylstack/blob/0c3f240225453a945dd9dab3c43df26d3a7fab2f/templates/GhaylStack.NET.StarterKit.csproj), [CLI package](https://github.com/GhaylStack/ghaylstack/blob/0c3f240225453a945dd9dab3c43df26d3a7fab2f/src/Tools/CLI/GhaylStack.CLI.csproj), [recorded validation links](https://github.com/GhaylStack/ghaylstack/blob/0c3f240225453a945dd9dab3c43df26d3a7fab2f/README.md) and [release limitations](https://github.com/GhaylStack/ghaylstack/blob/0c3f240225453a945dd9dab3c43df26d3a7fab2f/KNOWN-LIMITATIONS.md).
