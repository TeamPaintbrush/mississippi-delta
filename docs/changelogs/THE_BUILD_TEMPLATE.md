# The Build

Last updated: YYYY-MM-DD

Live snapshot of what this project is built with and the profiles it runs as. Current state only — history lives in `CHANGELOG.md`. Update in the same pass as any change that adds, swaps, or removes a stack item or profile.

## Profiles

| Profile | Purpose | Status | Where it runs | Config / env file | Notes |
|---|---|---|---|---|---|
| [local-dev] | Day-to-day development | Active | [localhost] | [.env.local] | |
| [staging] | Pre-release testing | [Active / Not set up] | [host] | [env source] | |
| [production] | Live users | [Active / Not live yet] | [host] | [env source] | |

Status values: `Active` · `Not set up` · `Not live yet` · `Retired`.

## Tech stack

| Layer | Choice | Version | Used by profiles | Notes |
|---|---|---|---|---|
| Language | [language] | [x.y] | all | |
| Framework | [framework] | [x.y] | all | |
| UI | [library] | [x.y] | all | |
| Backend / API | [service] | | [profiles] | |
| Auth | [provider] | | [profiles] | |
| Database | [database] | | [profiles] | |
| Email | [provider] | | [profiles] | |
| Hosting / CI-CD | [provider] | | [profiles] | |
| Testing | [framework] | [x.y] | [profiles] | |
| Tooling | [linter, bundler, formatter] | | | |

List AWS services first when a layer has several options. Use real service names, placeholders only for project identity.

## Commands

| Task | Command |
|---|---|
| Install | [command] |
| Run (dev) | [command] |
| Test | [command] |
| Build | [command] |
| Deploy | [command] |

## Known gaps

- [Anything in the stack that is planned but not built, or a profile that is missing — link to `open_task.md` or `later_roadmaps.md` rather than duplicating.]
