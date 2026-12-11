---
title: "Development demo accounts"
description: "Explore root administration, tenant roles and seeded data without confusing development with deployment."
section: "getting-started"
order: 5
---

## Try the browser demo without an account

For a quick exploration, open the [interactive website demo](/demo/?lang=en). It is a separate simulation with sample data and does not use the passwords below. Create a ticket, change its status, make an approval decision, browse the catalog and change workspace branding. Changes stay in this browser; reset the demo to restore its initial records. This simulation does not test server authentication, authorization or tenant isolation; those require the real application described below. Also see the [local setup explanation](/start/?lang=en).

## Wait for development seeding

The default Aspire run executes `apply --seed`, then `seed-demo`, before starting the API. The second step creates Acme and Globex, populates sample data and aligns demo users with `Seed:DemoPassword`. Its default in the development setup is `Password123!`.

These are public development credentials for an isolated local environment. A normal production Compose deployment runs `apply --seed` only and uses your `SEED_ADMIN_PASSWORD` for the initial root administrator. It does not create the same demo workspace.

## Choose an account and tenant together

| Workspace | Tenant | Account | Purpose |
| --- | --- | --- | --- |
| Admin demo picker | `root` | `superadmin@root.com` | Platform operator |
| Admin | `root` | `admin@root.com` | Root tenant administrator |
| Dashboard | `acme` | `admin@acme.com` | Acme administration |
| Dashboard | `acme` | `manager@acme.com` | Manager role |
| Dashboard | `acme` | `support@acme.com` | Support role |
| Dashboard | `acme` | `alice@acme.com` | Basic member |
| Dashboard | `globex` | `admin@globex.com` | Globex administration |
| Dashboard | `globex` | `dave@globex.com` | Basic member |

Accounts in `root` use Admin, while Acme and Globex accounts use Dashboard. The API rejects root sign-in through Dashboard with `403`; see [authentication](authentication.md).

After default `seed-demo`, these accounts use the shared demo password. Do not combine an Acme email with the Globex tenant identifier. An account's role does not remove the tenant boundary.

## Explore a repeatable scenario

Open the operator console first and inspect tenant provisioning. Then open Acme and Globex in different browser profiles so saved tokens and preferences do not overwrite each other.

In Acme, inspect catalog entries, tickets and chat. Compare an administrator with a basic or support account: navigation and permitted actions should reflect their actual role. Switch Arabic/English and light/dark appearance, then verify the active tenant remains correct. See [authorization](authorization.md) for the difference between a hidden menu item and server authorization.

The seed includes richer Acme examples and a smaller Globex dataset. It creates sample subscription data directly for demonstration; seeding is not evidence that an external payment workflow ran.

## Run the seeder explicitly

When operating without AppHost, configure a disposable development database and apply migrations first. This shell example uses Bash environment syntax:

```sh
DOTNET_ENVIRONMENT=Development dotnet run --project src/Host/GhaylStack.DbMigrator -- apply --seed
DOTNET_ENVIRONMENT=Development dotnet run --project src/Host/GhaylStack.DbMigrator -- seed-demo
```

In PowerShell, set `$env:DOTNET_ENVIRONMENT='Development'` before the commands. Replace `GhaylStack` paths with your generated project name when needed. The console host uses `DOTNET_ENVIRONMENT`; setting only `ASPNETCORE_ENVIRONMENT` does not establish its development environment.

## Diagnose unexpected sign-in results

If the picker fills credentials but login fails, check the seeder's completion, tenant identifier and the API origin before resetting a database. A fresh `apply --seed` root account may have a different password from the later demo state. Re-running demo seeding reuses records and can realign passwords; it is not a restore operation for a modified dataset.

Successful acceptance means the API authenticates the selected account and returns tenant-scoped data. A populated login dialog by itself proves neither condition.

## Sources and related guides

[Demo seeder](https://github.com/GhaylStack/ghaylstack/blob/fa7b60f88571e04b3d927e082e794dcb8246dfe3/src/Host/GhaylStack.DbMigrator/DemoSeed/DemoSeeder.cs), [Admin account picker](https://github.com/GhaylStack/ghaylstack/blob/fa7b60f88571e04b3d927e082e794dcb8246dfe3/clients/admin/src/pages/login.demo-accounts.ts), [Dashboard account picker](https://github.com/GhaylStack/ghaylstack/blob/fa7b60f88571e04b3d927e082e794dcb8246dfe3/clients/dashboard/src/pages/login.demo-accounts.ts) and [migrator dispatch](https://github.com/GhaylStack/ghaylstack/blob/fa7b60f88571e04b3d927e082e794dcb8246dfe3/src/Host/GhaylStack.DbMigrator/Program.cs). Continue with [tenants](tenants.md) and [sessions](sessions.md).
