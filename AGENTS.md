# AGENTS.md

This file gives guidance to coding agents that work in this repository.

## Project Overview

This is a Bitfocus Companion module for controlling [Stagetimer.io](https://stagetimer.io/) timers remotely. It integrates with Companion using the `@companion-module/base` framework.

## Commands

- `yarn lint` - Run ESLint on `./src`
- `yarn test` - Run tests using Node.js built-in test runner
- `yarn package` - Build the module archive (the build copies the `package.json` version into the manifest)

## Companion Compatibility

- `@companion-module/base` is pinned to `~1.14` (module API 1.14), so the module runs on **Companion 4.2 and newer**. Companion refuses to load a module whose API version is newer than it supports.
- The module relies on API 1.13+ behaviour: Companion resolves variables in `textinput` fields that have `useVariables` before the action callback runs. Don't call `parseVariablesInString` on those fields.
- **Moving to base 2.x on or after 2027-04-19**, one year after Companion 4.3 (2026-04-19), the first release with module API 2.0. The move drops Companion 4.2. Until that date, don't upgrade base past 1.x and don't use API 2.0 features such as expressions in options.

## Code Style

ESLint is configured with:
- 2-space indentation
- Single quotes
- No semicolons
- Trailing commas in multiline
- Space before function parentheses
- Unused variables prefixed with `_` are allowed

## Architecture

### Module Entry Point (`src/index.js`)
`ModuleInstance` extends `InstanceBase` from Companion and orchestrates:
- Configuration validation and updates
- API client instantiation
- Socket connection management
- Loading of actions, feedbacks, variables, and presets

### Communication Layer
- **`src/api.js`** - HTTP RPC client for Stagetimer.io API v1. Sends actions with query parameters to `/v1/` endpoints.
- **`src/socket.js`** - Socket.io client for real-time state updates. Connects to the Stagetimer.io WebSocket API and receives events like `playback_status`, `room`, `current_timer`, `next_timer`, `flash`, and `message`.

### State Management (`src/state.js`)
Central state store with update functions that:
1. Merge incoming state
2. Update Companion variables via `setVariableValues()`
3. Trigger feedback checks via `checkFeedbacks()`

A timekeeper service (`setInterval` at 250ms) updates playback state while timers are running.

### Companion Integration
- **`src/actions.js`** - Defines transport controls (start/stop/reset/next/previous), viewer controls (flash/blackout/focus), timer-specific actions, and message actions. Actions map to API endpoints.
  - `sendActionToApi` turns options into API params. `assignTruthyOptionsToParams` keeps `''` and `0` (it drops only `null`, `undefined` and `false`), so every new option needs a decision on its empty value. `(Default)` dropdowns (id `0`) are dropped, since the API rejects `0`. On Update timer, empty text fields are dropped unless `Clear empty fields` is on, so the timer keeps its value. Whole-number fields are text with variables and become numbers right before sending.
  - Changing an option's type or stored value needs an upgrade script in `src/upgrades.js`. Only ever append scripts, and never change a released one.
- **`src/feedbacks.js`** - Boolean feedbacks for playback state, timer phases (yellow/red warnings), and viewer modes.
- **`src/actionErrors.js`** - Tracks which buttons' last action failed, by `controlId`. The advanced `actionFailed` feedback draws a red warning triangle (raw RGBA, drawn in code) on those buttons, and `lastActionError` holds the message. `sendActionToApi` reports every result here, and a new config clears them. Failures from Companion's own regex check never reach the module, so they only show in the log.
- **`src/variables.js`** - Exposes room info, current/next timer details, and time display values.
- **`src/presets.js`** - Pre-configured button presets for common operations.
- **`src/config.js`** - Configuration fields and validation (Room ID, API Key, API URL).

### Type System (`src/types.js`)
JSDoc typedefs for TypeScript-like type checking. Key types:
- `StagetimerConfig` - Module configuration
- `State` - Full module state shape
- `PlaybackState`, `TimerState`, `RoomState`, `MessageState` - State slices
- `ApiResponse`, `StatusData`, `RoomData`, `TimerData` - API response types

## Key Dependencies

- `@companion-module/base` - Companion module framework
- `socket.io-client` - WebSocket client for real-time updates

Time formatting lives in `src/timeutils/` (vendored, not a dependency).

## Documentation

The user-facing documentation lives in the landing page repo:
`stagetimer-landing/src/pages/docs/integration-with-streamdeck-companion.md`

When updating the docs after code changes, also update the version badge at the top of the file to match the current module version in `package.json`.

- **Feedbacks:** in HELP.md, the landing docs and the changelog, give each feedback one short line on what it means, for example "Action failed: the last Stagetimer action of the button failed." Don't describe how a preset draws it (colors, corners, layering). Each button decides how it looks.
- **Page template** (`stagetimer-landing/public/files/stagetimer-companion-page.companionconfig`): it must keep working with older module versions, because people import it with whatever module version they have installed. Don't add feedbacks that only a newer module version has; on an older one they show as broken on every button. Guard variables that only a newer version has: `$(x) && $(x) != '$NA'`. Companion turns an unknown variable into the string `"$NA"`, which counts as true.
