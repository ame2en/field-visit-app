# Field Visit Log

An offline-first mobile app for field agents to record shop visits. Visits are saved on the device immediately and sync automatically when connectivity returns.

## Features

- View today's visits, newest first.
- Log a shop name, outcome and optional note.
- Open a visit card to see its full details and sync status.
- Keep visits in SQLite across app restarts.
- Retry failed sync attempts with increasing delays while the app is active.
- View connectivity and pending visits in the network sheet, or start a sync manually.

Sync uses a local SQLite stub that records each visit ID once. It simulates server receipt on the device and does not send data to a remote service.

## Getting started

### Prerequisites

- Node.js 24.3 or later in the 24.x release line, with npm
- An Android device with a compatible version of Expo Go, or an Android emulator

### Run locally

From the repository root, install dependencies and start Expo.

```sh
npm ci
npm start
```

Scan the QR code with Expo Go on Android. The device and development computer should be on the same network. For an Android emulator, start the emulator and press `a` in the Expo terminal.

## Try offline sync

1. Open the app and log a visit.
2. Turn off the device's internet connection and log another visit.
3. Confirm the new visit shows **Pending**.
4. Restore connectivity and confirm it changes to **Synced**.
5. Restart the app and confirm the visits are still present.

Expo Go may need the development server to reload the app. Load the app before disconnecting, or use an installed build with a bundled JavaScript bundle for a fully offline cold start.

## Checks

```sh
npm test
npm run typecheck
```

The Jest tests cover form validation and saving, visit storage calls, sync status transitions, retries and reconnection. They mock native storage and network APIs. Use the Android checks above to verify the native integration.

## Project structure

```text
src/app/          Expo Router screens and layout
src/components/   Reusable UI components
src/contexts/     Visit state and actions
src/database/     SQLite schema, migrations and queries
src/hooks/        Connectivity and sync scheduling
src/sync/         Sync worker and local receipt stub
src/types/        Visit types
src/i18n/         UI strings
__tests__/        Automated tests
```

## Contributing

1. Create a branch for your change.
2. Keep changes focused and add or update tests for changed behavior.
3. Run `npm test` and `npm run typecheck`.
4. Open a pull request describing the change and how you verified it.

## Future work

Replace the local stub with an authenticated API that accepts visit IDs idempotently. Define data retention and security requirements before deploying it for real field use.
