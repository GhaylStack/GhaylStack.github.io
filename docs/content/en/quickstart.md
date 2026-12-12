---
title: "Run GhaylStack locally"
description: "Start a source checkout or generated project and verify both web workspaces against the API."
section: "getting-started"
order: 3
---

## Create an application with 1.1.0

Install the matching [CLI and StarterKit 1.1.0 packages](/downloads/) in a fresh .NET profile. Use a workspace outside the download folder to keep normal dependency feeds available.

Check `g --version` and run `dotnet new uninstall` without arguments to list templates. Confirm that the CLI and the only installed GhaylStack template are both version 1.1.0.

Start Docker and complete the [prerequisites](prerequisites.md). Run these commands from your workspace. Press Ctrl+C to stop the services.

```sh
g new MyCompany
g run MyCompany --dry-run
g run MyCompany
```

## Watch the steps or try it now

Watch the [one-minute setup explanation](/start/?lang=en), with copyable commands and a complete transcript. Or open the [interactive demo](/demo/?lang=en) without installing or signing in: tickets, approvals, a catalog and workspace branding with sample data. The demo runs in your browser and saves changes locally; it has no live API or database. The video duration describes the explanation, while first installation time depends on your computer and connection.

## Windows: run in one command

In **v1.1.0**, Windows users can run `run-local.cmd` from CMD or `.\run-local.ps1` in PowerShell. The launcher checks .NET 11, npm and Docker Desktop, repairs common Docker PATH problems only for the current session, installs locked web dependencies when necessary and starts Aspire.

```powershell
.\run-local.ps1 -CheckOnly
.\run-local.ps1 -TrustDevCertificate
```

The default web URLs are **http://localhost:5173** (Admin) and **http://localhost:5174** (Dashboard). Aspire runs at **https://localhost:15888**; obtain the API's actual HTTPS URL from Aspire. `-WebHttps` optionally uses HTTPS for Vite. Development uploads to RustFS over signed HTTP can be blocked as mixed content; use the [production Caddy HTTPS proxy](deployment.md) for complete TLS. See [Windows troubleshooting](https://github.com/GhaylStack/ghaylstack/blob/f46ca14700a1e87a8edc99824a01825b878041b1/docs/WINDOWS-LOCAL.md).

## Choose the correct project paths

Complete [prerequisites](prerequisites.md) and start Docker. The two paths below lead to the same local application shape, but their solution and host names differ.

| Starting point | Solution | AppHost |
| --- | --- | --- |
| GhaylStack source checkout | `src/GhaylStack.slnx` | `src/Host/GhaylStack.AppHost` |
| Project generated as MyCompany | `src/MyCompany.slnx` | `src/Host/MyCompany.AppHost` |

A source clone retains GhaylStack names. Use [project generation](project-generation.md) when you want your own application names. All following commands run from the corresponding project root.

## Run the 1.1.0 release from source

```sh
git clone https://github.com/GhaylStack/ghaylstack.git
cd ghaylstack
git checkout --detach f46ca14700a1e87a8edc99824a01825b878041b1
npm ci --prefix clients/admin
npm ci --prefix clients/dashboard
dotnet build src/GhaylStack.slnx -c Release
pwsh src/Host/GhaylStack.Api/bin/Release/net11.0/playwright.ps1 install chromium
dotnet run --project src/Host/GhaylStack.AppHost --launch-profile https
```

This checkout selects 1.1.0. For the older 1.0.2, use `git checkout v1.0.2` instead. The browser installation is for PDF printing; consult [PDF rendering](pdf.md) for Linux dependencies and runtime identity requirements.

If the build reports `MSB5002` because the first Aspire CLI restore through DNX exceeded 120 seconds, run this command from the checkout with the same .NET profile.

```sh
dotnet dnx --yes aspire.cli@17.0.1 -- --version
```

Once it prints the version, retry the failed build. If the restore fails, check access to your configured NuGet feeds and read the restore error.

## Generate an application with legacy 1.0.2

**Build warning for 1.0.2.** The published packages generated a project, but its clean default build stopped when NuGet audit reported [NU1902](https://github.com/advisories/GHSA-47j5-f64q-w7xc) and [NU1903](https://github.com/advisories/GHSA-jhxf-6qff-p2jg) as errors. Keep auditing enabled. To try the updated dependencies, [run the f46ca14 release source](#run-the-110-release-from-source).

Use a fresh .NET profile for the published pair. If you have other templates, [check the active version](project-generation.md) before generating your project.

```sh
dotnet tool install --global GhaylStack.CLI --version 1.0.2
dotnet new install GhaylStack.NET.StarterKit@1.0.2
g new MyCompany
cd MyCompany
dotnet build src/MyCompany.slnx -c Release
pwsh src/Host/MyCompany.Api/bin/Release/net11.0/playwright.ps1 install chromium
dotnet run --project src/Host/MyCompany.AppHost --launch-profile https
```

The CLI attempts `npm ci` for both web apps. If it reported an npm warning, or you selected `--skip-install`, run the two npm commands from the source example before starting. Applications generated with `--no-aspire` need separately configured services and an explicit migration step; this AppHost recipe does not apply to them.

## Follow startup in Aspire

Open the Aspire dashboard URL printed in the terminal. AppHost builds or starts PostgreSQL, Valkey and RustFS, initializes the storage bucket, runs the migrator and then provisions development demo data. The API waits for its required initialization jobs. Both React apps wait for the API.

A completed one-shot migrator is expected to stop successfully; it is not a service that must remain running. If the API stays waiting, open the preceding job's logs. See [troubleshooting](troubleshooting.md) before clearing containers or volumes.

## Verify the first session

Open the endpoints shown by Aspire. Admin defaults to `http://localhost:5173`; Dashboard defaults to `http://localhost:5174`. Use [demo accounts](demo-accounts.md) to enter the root console and a demonstration tenant.

Check API `/health/live` and `/health/ready` at the displayed API origin. The first confirms the process responds; the second returns 200 only when registered checks are healthy. Open Acme and Globex in separate browser profiles, verify each tenant name, switch Arabic/English and load a ticket or catalog page. A page shell alone does not establish API connectivity.

Stop AppHost with `Ctrl+C`. Data volumes persist, and the default container lifetime is persistent; inspect Docker if you also need to stop remaining containers. Use session lifetime explicitly for disposable local runs.

## Sources and next steps

[Startup graph](https://github.com/GhaylStack/ghaylstack/blob/f46ca14700a1e87a8edc99824a01825b878041b1/src/Host/GhaylStack.AppHost/AppHost.cs), [generated README](https://github.com/GhaylStack/ghaylstack/blob/f46ca14700a1e87a8edc99824a01825b878041b1/README-template.md) and [health endpoints](https://github.com/GhaylStack/ghaylstack/blob/f46ca14700a1e87a8edc99824a01825b878041b1/src/BuildingBlocks/Web/Health/HealthEndpoints.cs). Continue to [configuration](configuration.md) or [add a feature](add-feature.md).
