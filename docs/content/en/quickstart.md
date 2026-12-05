---
title: "Run GhaylStack locally"
description: "Start a source checkout or generated project and verify both web workspaces against the API."
section: "getting-started"
order: 3
---

## Watch the steps or try it now

Watch the [one-minute setup explanation](/start/?lang=en), with copyable commands and a complete transcript. Or open the [interactive demo](/demo/?lang=en) without installing or signing in: tickets, approvals, a catalog and workspace branding with sample data. The demo runs in your browser and saves changes locally; it has no live API or database. The video duration describes the explanation, while first installation time depends on your computer and connection.

## Windows: one-command launcher — upcoming 1.0.2

The [Windows and HTTPS changes under review](https://github.com/GhaylStack/ghaylstack/pull/7) add a launcher that checks .NET 11, Node/npm and the Docker daemon, repairs common Docker Desktop PATH issues for its session, installs locked frontend packages as needed, and starts Aspire. **The published v1.0.1 source ZIP does not yet include this script**; use the manual steps below for that release.

From a checkout that includes the updated launcher:

```powershell
.\run-local.ps1 -CheckOnly
.\run-local.ps1 -TrustDevCertificate
```

Use `run-local.cmd` from CMD. Optional `-WebHttps` runs Vite over HTTPS; development RustFS signed HTTP links may be blocked as mixed content. Read the [Windows troubleshooting guide](https://github.com/GhaylStack/ghaylstack/blob/feat/windows-one-command-https-caddy/docs/WINDOWS-LOCAL.md).

## Choose the correct project paths

Complete [prerequisites](prerequisites.md) and start Docker. The two paths below lead to the same local application shape, but their solution and host names differ.

| Starting point | Solution | AppHost |
| --- | --- | --- |
| GhaylStack source checkout | `src/GhaylStack.slnx` | `src/Host/GhaylStack.AppHost` |
| Project generated as MyCompany | `src/MyCompany.slnx` | `src/Host/MyCompany.AppHost` |

A source clone retains GhaylStack names. Use [project generation](project-generation.md) when you want your own application names. All following commands run from the corresponding project root.

## Run a source checkout

```sh
git clone https://github.com/GhaylStack/ghaylstack.git
cd ghaylstack
git checkout v1.0.1
npm ci --prefix clients/admin
npm ci --prefix clients/dashboard
dotnet build src/GhaylStack.slnx -c Release
pwsh src/Host/GhaylStack.Api/bin/Release/net11.0/playwright.ps1 install chromium
dotnet run --project src/Host/GhaylStack.AppHost --launch-profile https
```

The tag selects the documented release rather than whatever the default branch later contains. The browser installation is for PDF printing; consult [PDF rendering](pdf.md) for Linux dependencies and runtime identity requirements.

## Run a generated application

For a new default application:

```sh
dotnet tool install --global GhaylStack.CLI --version 1.0.0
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

[Startup graph](https://github.com/GhaylStack/ghaylstack/blob/0c3f240225453a945dd9dab3c43df26d3a7fab2f/src/Host/GhaylStack.AppHost/AppHost.cs), [generated README](https://github.com/GhaylStack/ghaylstack/blob/0c3f240225453a945dd9dab3c43df26d3a7fab2f/README-template.md) and [health endpoints](https://github.com/GhaylStack/ghaylstack/blob/0c3f240225453a945dd9dab3c43df26d3a7fab2f/src/BuildingBlocks/Web/Health/HealthEndpoints.cs). Continue to [configuration](configuration.md) or [add a feature](add-feature.md).
