# Setup explained in a minute

This is a silent, illustrated 60-second guide, not a recording of an installation completed in one minute. Actual installation time depends on the computer and connection.

## 00:00 — Setup explained in a minute

GhaylStack on your computer Local setup explained in one minute

## 00:05 — Prepare your development tools

Prepare .NET 11, Node.js and Git. Start Docker. The PDF browser installer uses PowerShell 7.

## 00:12 — Install the project generator

1. Install the GhaylStack CLI Version 1.0.0

```sh
dotnet tool install --global GhaylStack.CLI --version 1.0.0
```

## 00:19 — Create your own project

2. Create your project as MyCompany Then open its folder.

```sh
g new MyCompany
cd MyCompany
```

## 00:26 — Build the project and prepare PDF

3. Build the project Then install the PDF browser.

```sh
dotnet build src/MyCompany.slnx -c Release
pwsh src/Host/MyCompany.Api/bin/Release/net11.0/playwright.ps1 install chromium
```

## 00:38 — Start your local environment

4. Start AppHost To launch the local environment.

```sh
dotnet run --project src/Host/MyCompany.AppHost --launch-profile https
```

## 00:47 — Open your local workspaces

Open the Aspire URL shown in your terminal. Wait for initialization, then open Admin or Dashboard.

## 00:54 — Try a practical first session

Use a development account to explore tickets and the catalog. Find every command in the quickstart.

## Running notes

Prerequisites: .NET SDK 11.0.100, Node.js compatible with `^20.19.0 || >=22.13.0`, Git, a running Docker Linux-container engine, and PowerShell 7 for the PDF browser installer. Follow the [prerequisites guide](../../docs/en/prerequisites/) for development certificates and Linux libraries.

The CLI attempts to install both web clients. If it reports an npm warning, or you used `--skip-install`, run these commands before AppHost:

```sh
npm ci --prefix clients/admin
npm ci --prefix clients/dashboard
```

These steps use the default project options. Projects generated with `--no-aspire` need a separate setup path.

Root accounts use Admin. Acme and Globex accounts use Dashboard. Open [development accounts](../../docs/en/demo-accounts/) and the [full quickstart](../../docs/en/quickstart/) to verify API connectivity.
