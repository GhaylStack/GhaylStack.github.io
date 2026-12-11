---
title: "Releases and upgrades"
description: "Identify the documented versions, interpret validation evidence and plan changes to an existing installation."
section: "reference"
order: 2
---

## Compare the preview with the public release

The 1.1.0 preview follows [this source revision](https://github.com/GhaylStack/ghaylstack/commit/f46ca14700a1e87a8edc99824a01825b878041b1). Use the [source checkout](quickstart.md) to try it. The preview adds `g run` for Aspire projects. Its package version is reserved for local candidate builds.

When another tab changes the signed-in user or tenant, Admin and Dashboard clear cached queries and reopen private views. Dashboard also does this when the impersonating operator changes. Save edits before switching accounts. Server authorization and session revocation still apply separately.

The public [GitHub release](https://github.com/GhaylStack/ghaylstack/releases/tag/v1.0.2), [CLI on NuGet](https://www.nuget.org/packages/GhaylStack.CLI/1.0.2) and [template on NuGet](https://www.nuget.org/packages/GhaylStack.NET.StarterKit/1.0.2) are **1.0.2**. Use the public commands below to install that version. Updating the CLI leaves existing generated projects unchanged.

**The default 1.0.2 build can fail NuGet audit.** Keep auditing enabled. [See the advisories and preview setup](quickstart.md).

## Preview dependencies

| Component | Preview version |
| --- | --- |
| .NET SDK | 11.0.101 (`latestPatch`) |
| EF Core | 11.0.1 |
| Aspire AppHost | 17.0.1 |

## Understand the stable scope

For preview `fa7b60f`, [native launch](https://github.com/GhaylStack/ghaylstack/actions/runs/48679308301) built an Android debug APK for the x86_64 emulator and an unsigned app for iOS Simulator. The [Android backend check](https://github.com/GhaylStack/ghaylstack/actions/runs/48679308533) exercised sign-in, Arabic and English, both themes and foreground restoration. Release signing and store distribution still require separate evidence. Physical Android and iPhone journeys, delivery and opening of push notifications after termination, and screen-reader speech on those devices await physical testing. On source `7093c64`, the [native Linux ARM64 check](https://github.com/GhaylStack/ghaylstack/actions/runs/48723095459) ran the generated project with Docker Engine and restored PostgreSQL on an Ubuntu ARM64 runner.

The optional mobile client is distributed as source. At the earlier revision `e964163`, the [Android emulator](mobile-android.md) exercised sign-in against a disposable backend. The [iOS Simulator](mobile-ios.md) reached the English sign-in form. Authenticated iOS journeys, physical devices and closed-app notifications need separate verification.

PDF printing requires a supported sandboxed Chromium environment. The private worker is an experimental deployment option, and its AWS deployment is unverified. These constraints belong to the installation decision, not only the release announcement.

## Read evidence with its revision

At the earlier revision `e964163`, [native Linux](https://github.com/GhaylStack/ghaylstack/actions/runs/48620265409/job/149416287395) exercised both web endpoints, synthetic API sign-in, a disposable database restore and shutdown. The [Windows consumer check](https://github.com/GhaylStack/ghaylstack/actions/runs/48620265209/job/149416287159) installed locally built packages and tested project generation. Each job built its own packages. For a changed installation, repeat [testing](testing.md) and [CI](ci.md).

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

[Changelog](https://github.com/GhaylStack/ghaylstack/blob/f46ca14700a1e87a8edc99824a01825b878041b1/CHANGELOG.md), [version properties](https://github.com/GhaylStack/ghaylstack/blob/f46ca14700a1e87a8edc99824a01825b878041b1/src/Directory.Build.props), [template package](https://github.com/GhaylStack/ghaylstack/blob/f46ca14700a1e87a8edc99824a01825b878041b1/templates/GhaylStack.NET.StarterKit.csproj), [CLI package](https://github.com/GhaylStack/ghaylstack/blob/f46ca14700a1e87a8edc99824a01825b878041b1/src/Tools/CLI/GhaylStack.CLI.csproj), [recorded validation links](https://github.com/GhaylStack/ghaylstack/blob/f46ca14700a1e87a8edc99824a01825b878041b1/README.md) and [release limitations](https://github.com/GhaylStack/ghaylstack/blob/f46ca14700a1e87a8edc99824a01825b878041b1/KNOWN-LIMITATIONS.md).
