# Ritual

**A private, local-first habit tracker for Windows and Android.**

You write your own check-in questions, such as *"How many pages did you read today?"* or
*"Did you work out?"*, and pick when each one should be asked. At that time Ritual sends a
notification with the question. Your answers build a weekly picture of which habits you are
actually keeping.

Ritual has no server, no account and no network access. Your habits and answers never leave
your device.

## Features

- **Your own questions, on your schedule.** Each habit has a time and either repeats on chosen
  days of the week or is asked once.
- **Three answer types, each with a goal.** Yes/No ("want Yes" or "want No"), a number with a
  target ("at least 20" or "at most 2"), or free text.
- **Check-in notifications.** Answer from the app or, on Android, straight from the
  notification. *Remind me in 15 min* snoozes a check-in.
- **Weekly progress.** A sticky-note style main view shows today's check-ins and this week's
  progress for every habit.
- **Android home-screen widget.** Shows today's rituals and the week at a glance. Tap **Yes**
  to complete a Yes/No ritual without opening the app.
- **Windows tray app.** Keeps running in the system tray after you close the window, so
  check-ins still arrive. Can start with Windows.
- **A daily quote** from writers and thinkers on habits and self-improvement.

## Privacy and security

Ritual stays simple on purpose, so that there is as little as possible to attack:

- **Fully local.** Data is kept in the app's own storage on each device. There is no backend,
  no login and no sync.
- **No network access.** The installed desktop app serves itself on `127.0.0.1` only, so it can
  be reached from your computer and nothing else.
- **Nothing to leak.** With no accounts, servers or third-party services, there are no
  credentials or remote databases to protect.

## Tech stack

| Part | Technology |
| --- | --- |
| App | React, TypeScript, TanStack Router / Start, Tailwind CSS, shadcn/ui |
| Windows | Electron (tray app, native notifications, NSIS installer) |
| Android | Capacitor, plus native Java for the widget, scheduled alarms and notification actions |
| Tests | Vitest and Testing Library |

## Project structure

```
src/
  lib/          Core logic: habit scheduling and goals, snooze, quotes, Android bridge
  routes/       Pages: the sticky note (/note) and the add/edit page (/)
  components/   UI components (check-in dialog, week bar, clock, daily quote)
  test/         Unit tests
desktop/        Electron wrapper and Windows installer build
mobile/         Capacitor Android project, native widget and notifications
vscode-extension/  Live preview of the app inside VS Code, for development
```

## Getting started

You need Node.js and npm.

```sh
git clone https://github.com/OkabiDor/Ritual.git
cd Ritual
npm install
npm run dev        # open http://localhost:8080
npm test           # run the unit tests
```

### Builds

- **Windows installer:** see [desktop/README.md](desktop/README.md).
- **Android APK:** see [mobile/README.md](mobile/README.md).

## How it was built

Ritual was built with AI coding agents, driven by feature specs and structured prompts I wrote.
I reviewed and tested the results. The agents' project rules are in [CLAUDE.md](CLAUDE.md) and
[AGENTS.md](AGENTS.md).

To keep the agents' token usage low, the codebase is indexed as a knowledge graph with
[graphify](https://github.com/Graphify-Labs/graphify) (see `graphify-out/`). Agents query the graph
for the part of the code they need instead of reading whole files.
