---
title: "Tenant resolution and data isolation"
description: "Understand tenant selection, shared databases and dedicated connections before extending data access."
section: "architecture"
order: 40
---

## Distinguish the two organizational levels

A tenant is an isolated workspace, represented by `AppTenantInfo`. A department or branch inside it is an organizational unit. Creating a department does not create a new tenant or database. Permission to perform an action and permission to reach a particular department are also separate decisions; see [authorization](authorization.md).

The root tenant supports platform administration. Tenant Dashboard work takes place inside the selected organization's context. Keep this distinction when designing links, background jobs, cache keys and integration events.

## Follow the tenant-resolution chain

`MultitenancyModule` configures Finbuckle strategies in this order:

1. The authenticated token's tenant claim.
2. The `tenant` HTTP header.
3. The `tenant` query parameter when earlier strategies did not resolve an identifier.

Claims therefore take precedence for ordinary authenticated requests. Changing a header cannot move an Acme user's authenticated request into Globex. Anonymous sign-in and refresh requests use the requested tenant because they have no authenticated tenant claim yet.

A separate post-authentication path permits a root-claim caller to select an existing target tenant using the header. This is an operator capability, not a pattern to copy into normal tenant features. Other checks, including feature-specific permissions, still apply.

## Understand the storage layers

The tenant registry is backed by `TenantDbContext`; the resolver uses a distributed-cache store before its EF store. Tenant metadata resolved from the database is placed in that cache.

Business contexts inherit `BaseDbContext`. The base applies tenant isolation to entities by default unless an entity explicitly implements `IGlobalEntity`. It also configures soft-delete filtering. In a module context, apply entity configurations before `base.OnModelCreating` so the base sees every entity, including child types introduced through relationships.

If `AppTenantInfo.ConnectionString` is set, the context uses that dedicated connection. Otherwise, it uses the configured shared database. A dedicated database still needs migrations, appropriate connection credentials and operational monitoring. The eventing drain provider enumerates tenant databases so outbox messages are not stranded in a database the dispatcher never visits.

## Handle lifecycle state

The module checks tenant activity and subscription validity on requests, including anonymous login and refresh. Non-root callers are rejected for an inactive tenant or after its configured grace period. Inside the grace period, `X-Subscription-Grace` exposes the remaining days. Platform operators have an explicit exemption in this guard; it does not mean every business operation is globally authorized.

Investigate tenant state as well as user permissions when a previously working request returns 403. Avoid assuming every 403 means the role lost a claim.

## Verify isolation deliberately

Use two development tenants and distinct accounts. Create a record in the first, then try its identifier while authenticated to the second. Repeat list, detail, update, delete and export paths. Test a mismatched `tenant` header with a normal tenant token and verify it does not change the authenticated tenant.

For a new entity, run architecture tests and add a database integration case for isolation. For a background process, establish the tenant context before resolving tenant-dependent contexts. A background task has no incoming HTTP request from which to infer it automatically.

Read [persistence](persistence.md), [background jobs](background-jobs.md) and [eventing](eventing.md) before extending these paths.

## Implementation references

- [Tenant resolution and lifecycle guard](https://github.com/GhaylStack/ghaylstack/blob/56f55bf9d7c77675cf770fff941fe68273618271/src/Modules/Multitenancy/Modules.Multitenancy/MultitenancyModule.cs)
- [Tenant constants](https://github.com/GhaylStack/ghaylstack/blob/56f55bf9d7c77675cf770fff941fe68273618271/src/BuildingBlocks/Shared/Multitenancy/MultitenancyConstants.cs)
- [Tenant-aware context](https://github.com/GhaylStack/ghaylstack/blob/56f55bf9d7c77675cf770fff941fe68273618271/src/BuildingBlocks/Persistence/Context/BaseDbContext.cs)
- [Tenant isolation conventions](https://github.com/GhaylStack/ghaylstack/blob/56f55bf9d7c77675cf770fff941fe68273618271/src/BuildingBlocks/Persistence/TenantIsolationExtensions.cs)
- [Isolation tests](https://github.com/GhaylStack/ghaylstack/blob/56f55bf9d7c77675cf770fff941fe68273618271/src/Tests/Architecture.Tests/TenantIsolationTests.cs)
