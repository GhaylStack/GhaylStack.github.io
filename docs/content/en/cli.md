---
title: "The g command"
description: "Reference the real CLI commands, options, version behavior and failure signals."
section: "reference"
order: 1
---

## Launch with the preview CLI

The 1.1.0 preview adds `g run`. With the matching preview tool and an Aspire project, use `g run MyCompany --dry-run` to check the target, then `g run MyCompany`. Stop with Ctrl+C. New preview projects keep the development signing key in the ignored API file `appsettings.Development.local.json`. Keep it and the Compose `.env` private.

The install commands below select public 1.0.2. Use `run-local.cmd` on Windows or start AppHost as shown in [quickstart](quickstart.md).

## Install and inspect the tool

The package is `GhaylStack.CLI`; its executable is `g`. This documented CLI version targets .NET 11 and is separate from the project-template package.

**The default 1.0.2 build can fail NuGet audit.** Keep auditing enabled. [See the advisories and preview setup](quickstart.md).

Use a fresh .NET profile for the published pair. If you have other templates, [check the active version](project-generation.md) before generating your project.

```sh
dotnet tool install --global GhaylStack.CLI --version 1.0.2
dotnet new install GhaylStack.NET.StarterKit@1.0.2
g --help
g info
```

If the tool is already installed, use `dotnet tool update --global GhaylStack.CLI --version 1.0.2` to select this version. `g info` displays the installed CLI, installed template and SDK, and attempts NuGet version lookups. An unavailable online lookup does not establish that your local installation is broken.

## Create an application

```sh
g new MyCompany --output ./MyCompany --non-interactive
g new MyApi --no-frontend --no-aspire --git false
g new MobileDesk --mobile --skip-install
```

Running `g new` without a name prompts for the name, Aspire and frontend choices. Supplying a name uses Aspire and both web apps unless excluded. The mobile client is opt-in. The target must be empty; the CLI rejects an occupied output directory.

| Option | Effect |
| --- | --- |
| `--output`, `-o` | Choose the output directory |
| `--no-aspire` | Exclude AppHost |
| `--no-frontend` | Exclude Admin and Dashboard |
| `--mobile` | Include the Expo client |
| `--skip-install` | Skip npm installation in the two web clients |
| `--non-interactive` | Use defaults without prompts; name is required |
| `--git false` | Skip repository initialization |
| `--dry-run` | Print the selection without creating files |

Unknown options are rejected. Template-engine switches such as `--frontend false` belong to `dotnet new`, not `g new`.

## Know what creation performs

The command ensures a compatible template is installed, preserves a newer or local template installation, generates the project, and creates development secrets and a Compose `.env`. It attempts npm installation and Git initialization, then prints next steps.

An npm failure is reported as a warning and does not necessarily make `g new` fail. Read the output and run `npm ci` manually where required. Generation succeeds when files are created; compilation, migrations and application acceptance remain separate steps in [quick start](quickstart.md).

## Check the development environment

```sh
g doctor
```

Doctor checks .NET, Git, Docker, template installation and selected API/Aspire ports. Failures return exit code 1; warnings can still return 0. It does not verify Node/npm, every frontend port, actual container startup, the database or PDF rendering. Use [prerequisites](prerequisites.md) to finish those checks.

A shell alias may already occupy `g`. Inspect command resolution in your shell, remove or rename your own alias if desired, or invoke the installed executable by its full path. The tool does not edit shell profiles.

## Update tools without overwriting your application

`g update` updates the global CLI and installs the latest template available from NuGet. It returns 1 if either update fails. These operations affect tooling and future project generation; they do not merge new starter-kit code into an application you have already created. Review [release guidance](releases.md) before upgrading an existing project.

## Sources

[Command registration](https://github.com/GhaylStack/ghaylstack/blob/f46ca14700a1e87a8edc99824a01825b878041b1/src/Tools/CLI/Program.cs), [new](https://github.com/GhaylStack/ghaylstack/blob/f46ca14700a1e87a8edc99824a01825b878041b1/src/Tools/CLI/Commands/NewCommand.cs), [doctor](https://github.com/GhaylStack/ghaylstack/blob/f46ca14700a1e87a8edc99824a01825b878041b1/src/Tools/CLI/Commands/DoctorCommand.cs), [update](https://github.com/GhaylStack/ghaylstack/blob/f46ca14700a1e87a8edc99824a01825b878041b1/src/Tools/CLI/Commands/UpdateCommand.cs) and [package identity](https://github.com/GhaylStack/ghaylstack/blob/f46ca14700a1e87a8edc99824a01825b878041b1/src/Tools/CLI/GhaylStack.CLI.csproj).
