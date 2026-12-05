---
title: "Deploy with Docker Compose"
description: "Build the shipped containers, run initialization and verify the deployed web applications."
section: "operations"
order: 2
---

## Prepare a deployment directory

The shipped Compose file lives in `deploy/docker`. It builds the API, migrator, both web clients and supporting service images from the source tree. Use a reviewed release and keep its database and file-store backups with your deployment records.

```sh
cd deploy/docker
cp .env.example .env
```

Copy only when `.env` does not already exist. A project generated with `g` may already have a file containing unique local credentials; do not overwrite it. Edit the file privately before starting the stack. The examples below assume the standard component set.

## Set URLs, credentials and delivery

| Values to configure | Why they matter |
| --- | --- |
| `FSH_API_URL`, `FSH_ADMIN_URL`, `FSH_DASHBOARD_URL` | Browser access, runtime client settings and allowed origins |
| `FSH_S3_PUBLIC_URL` | Browser-reachable signed upload/download endpoint |
| `JWT_SIGNING_KEY`, `SEED_ADMIN_PASSWORD` | Authentication and initial root account |
| `HANGFIRE_USERNAME`, `HANGFIRE_PASSWORD` | Jobs dashboard access |
| `POSTGRES_PASSWORD`, `REDIS_PASSWORD`, `RUSTFS_ACCESS_KEY`, `RUSTFS_SECRET_KEY` | Service credentials |
| `FSH_SMTP_*`, `FSH_MAIL_FROM` | Mail transport and accepted sender |

Keep the shipped variable names, including `FSH_*`, because they are the actual Compose inputs. The example enables Mailpit: mail stays in the local catcher until you configure a real provider and remove the `mail-catcher` profile. See [mailing](mailing.md).

## Build and start

```sh
docker compose config --quiet
docker compose up -d --build
docker compose ps --all
docker compose logs migrator
docker compose logs api
```

The migrator runs `apply --seed`; the API waits for successful migration and storage initialization. Expect the migrator to exit with code 0. Acme/Globex demo seeding is not part of this production graph. First sign-in uses tenant `root`, email `admin@root.com` and your configured `SEED_ADMIN_PASSWORD`.

The API image installs its matching Chromium build and runs without root. Compose supplies the reporting seccomp profile. Confirm the deployment host supports that sandbox before accepting PDF output.

## Put a TLS edge in front

**Published v1.0.1:** Compose does not include an HTTPS reverse proxy; configure your own secure TLS edge for this release. **Upcoming 1.0.2 candidate:** an optional [Caddy/Compose overlay](https://github.com/GhaylStack/ghaylstack/pull/7) is under review. These new commands do not work with the v1.0.1 archive.

For a source version that contains the Caddy overlay, create DNS A/AAAA records, open TCP 80/443, set your four real domains and strong secrets in `deploy/docker/.env`, then run:

```sh
docker compose -f docker-compose.yml -f docker-compose.https.yml config --quiet
docker compose -f docker-compose.yml -f docker-compose.https.yml up -d --build
```

The updated base Compose binds application and S3 host ports to `127.0.0.1`. Caddy issues/renews TLS certificates, redirects HTTP to HTTPS and reaches services on a private Docker network. The API already has trusted Forwarded Headers support; the overlay restricts it to the Caddy IP. Keep your real frontend origins in CORS and preserve the original Host header for S3 signed uploads. Read the [full production HTTPS guide](https://github.com/GhaylStack/ghaylstack/blob/feat/windows-one-command-https-caddy/docs/DEPLOY-HTTPS.md).


## Verify and update deliberately

From the host, inspect `/health/live` and `/health/ready` on the API and `/config.json` on both web clients. Then use the actual HTTPS origins to sign in, request an email, upload/download a file and generate a report. Verify the resulting organization and permissions, not just HTTP status.

For upgrades, back up and test restore first. Build the reviewed images, run the migrator explicitly before replacing API replicas, and retain its exit status. Do not assume an already-completed Compose job will rerun merely because you restarted a web container. Keep database rollback separate from application-image rollback.

## Sources and related guides

[Compose services](https://github.com/GhaylStack/ghaylstack/blob/0c3f240225453a945dd9dab3c43df26d3a7fab2f/deploy/docker/docker-compose.yml), [environment template](https://github.com/GhaylStack/ghaylstack/blob/0c3f240225453a945dd9dab3c43df26d3a7fab2f/deploy/docker/.env.example), [API Dockerfile](https://github.com/GhaylStack/ghaylstack/blob/0c3f240225453a945dd9dab3c43df26d3a7fab2f/src/Host/GhaylStack.Api/Dockerfile) and [migrator](https://github.com/GhaylStack/ghaylstack/blob/0c3f240225453a945dd9dab3c43df26d3a7fab2f/src/Host/GhaylStack.DbMigrator/Program.cs). Continue with [production preparation](production.md), [migrations](migrations.md) and [observability](observability.md).
