---
title: "Releases and upgrades"
description: "Identify the documented versions, interpret validation evidence and plan changes to an existing installation."
section: "reference"
order: 2
---

## Compare the preview with the public release

The 1.1.0 preview follows [this source revision](https://github.com/GhaylStack/ghaylstack/commit/e9641636f591ae10d983db847f6fe73fd10736d5). Use the [source checkout](quickstart.md) to try it. The preview adds `g run` for Aspire projects. Its package version is reserved for local candidate builds.

The public [GitHub release](https://github.com/GhaylStack/ghaylstack/releases/tag/v1.0.2), [CLI on NuGet](https://www.nuget.org/packages/GhaylStack.CLI/1.0.2) and [template on NuGet](https://www.nuget.org/packages/GhaylStack.NET.StarterKit/1.0.2) are **1.0.2**. Use the public commands below to install that version. Updating the CLI leaves existing generated projects unchanged.

## Preview dependencies

| Component | Preview version |
| --- | --- |
| .NET SDK | 11.0.101 (`latestPatch`) |
| EF Core | 11.0.1 |
| Aspire AppHost | 17.0.1 |

## Understand the stable scope

The release scope covers the server, Admin, Dashboard and the project template. The optional mobile client is experimental. The recorded earlier Android acceptance used an x86_64 emulator; it is not a claim of physical-device acceptance for the current release.

The release checks include mobile automated tests and Android/iOS bundle exports. Physical devices, the iOS simulator and closed-app remote push delivery require their own validation. See [Android](mobile-android.md) and [iOS](mobile-ios.md) for distinct setup paths.

PDF printing requires a supported sandboxed Chromium environment. The private worker is an experimental deployment option, and its AWS deployment is unverified. These constraints belong to the installation decision, not only the release announcement.

## Read evidence with its revision

For the linked preview revision, [native Linux](https://github.com/GhaylStack/ghaylstack/actions/runs/48620265409/job/149416287395) exercised both web endpoints, synthetic API sign-in, a disposable database restore and shutdown. The [Windows consumer check](https://github.com/GhaylStack/ghaylstack/actions/runs/48620265209/job/149416287159) installed locally built packages and tested project generation. Each job built its own packages. For a changed installation, repeat [testing](testing.md) and [CI](ci.md).

## Update tooling deliberately

```sh
g info
dotnet tool update --global GhaylStack.CLI --version 1.0.2
dotnet new install GhaylStack.NET.StarterKit@1.0.2
```

These commands inspect or select the documented tooling versions. `g update` instead requests the latest tool and template available at the time it runs. Neither method merges changes into a previously generated application's source files or database.

For an existing application, compare the relevant source changes, preserve your business features and update dependencies as a coherent change. Generate a disposable fresh project when you need to inspect the new template's output.

## Upgrade an installation with recovery in mind

Record the old and new revision, image tags, settings, schema changes and required manual actions. Test on an isolated copy of representative data. Preserve existing Terraform registry, region and image settings unless you intentionally migrate them; the changelog calls out changes to those defaults.

Back up and test restore, run DbMigrator before deploying the matching API, then verify sign-in, tenant permissions, files, mail and reports. Retain a recovery point and account for writes made after cutover. Reverting an image does not automatically reverse a database migration.

## Sources

[Changelog](https://github.com/GhaylStack/ghaylstack/blob/e9641636f591ae10d983db847f6fe73fd10736d5/CHANGELOG.md), [version properties](https://github.com/GhaylStack/ghaylstack/blob/e9641636f591ae10d983db847f6fe73fd10736d5/src/Directory.Build.props), [template package](https://github.com/GhaylStack/ghaylstack/blob/e9641636f591ae10d983db847f6fe73fd10736d5/templates/GhaylStack.NET.StarterKit.csproj), [CLI package](https://github.com/GhaylStack/ghaylstack/blob/e9641636f591ae10d983db847f6fe73fd10736d5/src/Tools/CLI/GhaylStack.CLI.csproj), [recorded validation links](https://github.com/GhaylStack/ghaylstack/blob/e9641636f591ae10d983db847f6fe73fd10736d5/README.md) and [release limitations](https://github.com/GhaylStack/ghaylstack/blob/e9641636f591ae10d983db847f6fe73fd10736d5/KNOWN-LIMITATIONS.md).
