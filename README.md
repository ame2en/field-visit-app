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

The visits screen and form save and load visits through Expo SQLite. A local sync worker records receipt in a second SQLite table. Offline testing will require loading the app first, or an installed build with its JavaScript bundled on the device.

## Local storage

- `src/database/database.ts` opens the database and migrates older schemas to version 4. Existing visits are preserved.
- `src/database/visits.ts` reads and inserts visits using parameterized SQL.
- `src/contexts/visits-context.tsx` loads saved visits and updates the screen after a successful save.

To check persistence on Android, log a visit, close and reopen the app, and confirm that the visit appears under today's visits.

### Sync and offline recovery

- `src/sync/local-visit-stub.ts` stores received visits by ID in `received_visits`. Repeated submissions of the same ID leave one receipt.
- `src/sync/sync-visits.ts` updates each visit from Pending or Failed through Syncing to Synced. A failed attempt remains saved for retry.
- `src/hooks/use-visit-sync.ts` starts sync when the app is active and connected, after saving, and when **Sync now** is pressed. Failed attempts retry after 2 seconds, then 4 seconds, up to 60 seconds.
- Interrupted Syncing visits return to Pending when the database opens.

To try offline recovery, load the app on Android, turn on airplane mode, and save a visit. It should remain Pending. Turn connectivity back on and confirm it becomes Synced. Expo Go may need the development server to load the app again after closing it.

The receipt is stored on the device for this assignment. A Synced badge confirms the local stub accepted the visit.

The Visits screen uses FlashList with fixed height cards. Tap a card to see the full visit details. The floating network button opens the network and sync sheet. The sheet also opens when connectivity is lost, sync fails, or a visit remains pending for several seconds.

### Try the database retry screen

Start the development server with the failure switch enabled.

```sh
EXPO_PUBLIC_SIMULATE_DATABASE_LOAD_ERROR=1 npm start -- --clear
```

Open the app in Expo Go. The first database opening attempt throws a simulated error in development. Tap **Try again** to load your saved visits. The failure occurs once per JavaScript session.

Stop the server and run `npm start` to disable the simulation. The switch only applies in development builds.

## Agreed design

- Expo, React Native and TypeScript, with Expo Router for navigation.
- Android first, with iOS testing planned later.
- Two screens for today's visits and logging a visit.
- Outcomes are Interested, Not interested and Follow-up. Shop name and outcome are required.
- SQLite stores visits and the local stub's received records separately. Visit IDs prevent duplicate receipts.
- Sync runs on startup, after saving, when connectivity returns and when the user taps Sync now. Failed attempts retry with increasing delays while the app is active.
- Visit badges show Pending, Syncing, Synced or Failed. A single sync worker prevents overlapping attempts.
- Use a clean white interface with readable text and outlined input fields.

The local stub simulates receipt on the device.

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
