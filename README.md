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

The visits screen and form save and load visits through Expo SQLite. The sync worker and local stub are still planned. Offline testing will require loading the app first, or an installed build with its JavaScript bundled on the device.

## Local storage

- `src/database/database.ts` opens the database and creates the version 1 schema.
- `src/database/visits.ts` reads and inserts visits using parameterized SQL.
- `src/contexts/visits-context.tsx` loads saved visits and updates the screen after a successful save.

To check persistence on Android, log a visit, close and reopen the app, and confirm that the visit appears under today's visits. Saving currently leaves each visit pending until sync is implemented.

## Agreed design

- Expo, React Native and TypeScript, with Expo Router for navigation.
- Android first, with iOS testing planned later.
- Two screens for today's visits and logging a visit.
- Outcomes are Interested, Not interested and Follow-up. Shop name and outcome are required.
- SQLite stores visits. The planned local stub will store received records separately and use visit IDs to prevent duplicate processing.
- Planned sync triggers include startup, saving, connectivity returning and the Sync now button. Failed attempts will retry with increasing delays while the app is open.
- Visit badges will show Pending, Syncing, Synced or Failed. A single sync worker will prevent overlapping attempts.
- Use a clean white interface with readable text and outlined input fields.

The planned local stub will simulate receipt on the device.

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
