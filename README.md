# Field Visit Log

A mobile app for field agents who record shop visits with unreliable connectivity.

## Requirements

- Show today's visits, newest first, using the device's local date.
- Log a shop name, an outcome and an optional note.
- Save visits on the device across restarts.
- Show each visit's sync status and retry failed syncs.

## Run the scaffold

Install Node.js and npm, then run these commands from the repository root.

```sh
npm ci
npm start
```

Open the project in Expo Go on an Android device by scanning the QR code. The phone and computer should be on the same network for this development workflow. You can also press `a` to open a configured Android emulator.

```sh
npm run typecheck
```

The visits screen and visit form are implemented. Visits currently live in app memory only, so they are lost when the app restarts. SQLite persistence and real sync behavior are still to be built. Offline testing will require loading the app first, or an installed build with its JavaScript bundled on the device.

## Agreed design

- Expo, React Native and TypeScript, with Expo Router for navigation.
- Android first, with iOS testing planned later.
- Two screens for today's visits and logging a visit.
- Outcomes are Interested, Not interested and Follow-up. Shop name and outcome are required.
- SQLite stores visits and a separate local stub's received records. Unique visit IDs prevent duplicate processing.
- Sync runs on startup, after saving, when connectivity returns and when the user taps Sync now. Failed attempts retry with increasing delays while the app is open.
- Visit badges will show Pending, Syncing, Synced or Failed. A single sync worker will prevent overlapping attempts.
- Use a clean white interface with readable text and outlined input fields.

The local stub simulates receipt on the device. It does not send data to a real server.

## Execution and review

1. Scaffold Expo and verify the development workflow.
2. Build the two screens and form validation.
3. Add SQLite persistence and verify restart behavior.
4. Add the local sync stub and retry worker.
5. Test failure recovery and duplicate prevention. Verify offline behavior on Android.
6. Review the code, document limitations and prepare the public repository.

Review each step before continuing. Commit and push only when instructed.

## Learning goals

Practice React state and effects, TypeScript, native layouts, SQL, asynchronous operations, retry logic, tests and Git review. Review Codex changes and verify behavior at each step.

## Next improvement

A real backend with authenticated, idempotent visit submission would replace the local stub. Its security and data retention requirements would need to be defined first.

## Optional features

Shop photos and a screen recording can be considered after the core is verified.
