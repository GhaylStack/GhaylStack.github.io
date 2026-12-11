---
title: "Welcome to GhaylStack"
description: "Understand the platform, its workspaces and the path from a starter project to your own application."
section: "getting-started"
order: 1
---

## Watch the steps or try it now

Watch the [one-minute setup explanation](/start/?lang=en), with copyable commands and a complete transcript. Or open the [interactive demo](/demo/?lang=en) without installing or signing in: tickets, approvals, a catalog and workspace branding with sample data. The demo runs in your browser and saves changes locally; it has no live API or database. The video duration describes the explanation, while first installation time depends on your computer and connection.

## What you build with GhaylStack

GhaylStack supplies the foundation for an application that serves multiple organizations. It combines a .NET API, an operator console and a tenant workspace, with shared services for identity, files, notifications and background processing. You add the rules that make the application useful to your organization: a transport request, an equipment record or another business process.

The source uses a modular monolith. Modules run in the same application while keeping their implementation behind contracts. A feature is developed through its request, validation, handler and endpoint. Read [architecture](architecture.md) before changing module dependencies.

## Choose the right workspace

| Surface | Intended work | Source location |
| --- | --- | --- |
| Admin | Operate tenants and platform administration | `clients/admin` |
| Dashboard | Work inside the selected tenant | `clients/dashboard` |
| API | Enforce application rules and access | `src/Host/GhaylStack.Api` |
| DbMigrator | Apply schema changes and explicit seeding | `src/Host/GhaylStack.DbMigrator` |
| AppHost | Coordinate local services and clients | `src/Host/GhaylStack.AppHost` |

Tenant membership, permission checks and organizational scope are separate concepts. A branded dashboard does not itself grant access. The API remains responsible for checking access when a request is made.

## Find the existing capability first

The thirteen modules cover Identity, Multitenancy, Organizations, Workflows, Reporting, Tickets, Catalog, Billing, Files, Chat, Notifications, Webhooks and Auditing. Start from the relevant module guide before implementing a similar service.

For example, [workflows](workflows.md) explains approvals and delegation; [tickets](tickets.md) explains service work; [reporting](reporting.md) explains scoped reports. Your application still defines the business connection between an approved request and a ticket. The presence of both modules does not automatically create that integration.

## Start an independent application

After completing [prerequisites](prerequisites.md), use the CLI to create a project with your solution name:

**The default 1.0.2 build can fail NuGet audit.** Keep auditing enabled. [See the advisories and preview setup](quickstart.md).

Use a fresh .NET profile for the published pair. If you have other templates, [check the active version](project-generation.md) before generating your project.

```sh
dotnet tool install --global GhaylStack.CLI --version 1.0.2
dotnet new install GhaylStack.NET.StarterKit@1.0.2
g new MyCompany
```

This creates a new application directory. It does not rename an existing checkout. The default includes Aspire and both React clients. Use [project generation](project-generation.md) for options and [quick start](quickstart.md) for the first run. Source contributors should use the source-checkout commands on that page instead.

## Understand the documented release

The source links follow the 1.1.0 release. The public CLI and template are both 1.0.2. The mobile client is available as source with emulator and Simulator coverage. See [releases](releases.md) before choosing a version.

A useful first acceptance check is to sign into Admin with the root account, then open Acme and Globex in separate browser profiles. Confirm the selected tenant, change the interface language and inspect a module you plan to extend. Completing that exercise establishes a working development environment, not production acceptance.

## Sources and next steps

[Platform README](https://github.com/GhaylStack/ghaylstack/blob/f46ca14700a1e87a8edc99824a01825b878041b1/README.md), [release limitations](https://github.com/GhaylStack/ghaylstack/blob/f46ca14700a1e87a8edc99824a01825b878041b1/KNOWN-LIMITATIONS.md) and [API composition](https://github.com/GhaylStack/ghaylstack/blob/f46ca14700a1e87a8edc99824a01825b878041b1/src/Host/GhaylStack.Api/Program.cs) establish the scope above. Continue with [prerequisites](prerequisites.md), or follow [add a feature](add-feature.md) after your first successful run.
