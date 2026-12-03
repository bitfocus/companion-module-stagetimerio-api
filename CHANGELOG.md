# Changelog


## Unreleased

New features:
- New `Action failed` feedback: a red warning sign in the corner of a button whose last action failed, so a failed button no longer goes unnoticed. It clears when the button succeeds again. The preset buttons have it; add it to your own buttons. New variable `$(stagetimer:lastActionError)` with the error message.
- The hours, minutes, seconds and wrap-up times (yellow and red) of the `Create timer` and `Update timer` actions accept variables, for example `$(internal:custom_minutes)`. Use it to build a number pad. Minutes and seconds above 59 are accepted: 90 minutes makes a 90-minute timer. Existing buttons are upgraded automatically.
- The `Start a timer` and `Stop a timer` presets target timer 1 and read `Start` and `Stop`, like `Reset`. Existing buttons keep their index.

Fixes:
- `Create timer`, `Update timer` and `Create message` failed with "Invalid value" when `Timer appearance`, `Timer type`, `Timer trigger` or `Text color` was left on `(Default)`, as in the `Create timer` preset. `(Default)` is no longer sent, so Stagetimer uses its default. In `Update timer` the choice is now called `(Unchanged)`, because the timer keeps its current value. Broken since v2.3.2.
- `Timer index` and `Message index` turn red in the editor when the value is not an index or a variable, for example `0` or `abc`. A timer index can be a group cue such as `2.1`, and either part can be a variable: `2.$(internal:cue)`.
- `Update timer` cleared the name, speaker, notes, start time and finish time when those fields were empty. Empty fields now keep the timer's value. To clear them, turn on the new `Clear empty fields` checkbox. A new `Update timer` button also starts with empty hours, minutes, seconds and wrap-up times, so it no longer resets the timer to 10 minutes. Existing buttons keep their values.


## v2.8.0

New features:
- Adds a variable for each custom field of the current and next timer, for example `$(stagetimer:currentTimerField.slides)`. `$(stagetimer:currentTimerFields)` and `$(stagetimer:nextTimerFields)` contain all fields as JSON.
- Adds `$(stagetimer:currentTimerIndex)` and `$(stagetimer:nextTimerIndex)`, the timer number in the rundown.
- Adds `$(stagetimer:running)` and `$(stagetimer:connected)`.
- Adds `$(stagetimer:lastStartedAt)`. It changes when a timer starts from the beginning, not on a resume or a reconnect. Use it in an "On variable change" trigger to fire a cue.
- Adds the group of the current and next timer: `$(stagetimer:currentTimerGroup)`, `$(stagetimer:currentTimerGroupId)`, `$(stagetimer:currentTimerGroupColor)` and the same for the next timer. They are empty when the timer is not in a group.
- Adds the `Group color` feedback and the `Current group` and `Next group` presets.
- Adds the `Show/hide message fullscreen` preset. The `Focus` feedback is now `Message is fullscreen`.
- The time display follows the overtime settings of the room: the overtime prefix (`+` or `-`) and the overtime behavior (continue, stop at zero or hide).
- Adds `$(stagetimer:timeOfDay)`, `$(stagetimer:currentTimerStartTime)` and `$(stagetimer:nextTimerStartTime)`. They use the time of day format of the room.
- Adds the `Time of day` preset.

Changes:
- The hours, minutes and seconds variables always have two digits. In overtime, the sign is on the hours.
- The module tries to reconnect without a limit.

Notes:
- The group, overtime and time of day format values need a current Stagetimer server. With an older server, the group variables are empty, the overtime prefix is `+` and the time of day uses the locale format.

## v2.7.1

Fixes:
- The logs no longer show the API key. They now show only if an API key is set. Logs written by earlier versions can contain the key. If you shared those logs, rotate your API key in Stagetimer and enter the new key in the Companion connection.

## v2.7.0

New features:
- Adds the `Transport: Jump playhead` action. It jumps the playhead of the selected timer forward or back by a number of milliseconds (positive jumps forward, negative jumps back). The duration does not change. It cannot jump back past the start of the timer. If it would, the timer does not move.
- Adds the `Jump back 10s` and `Jump forward 10s` presets to the Transport category.

## v2.6.1

Fixes:
- Fixes the current and next timer variables keeping stale values when there is no such timer. The next timer variables now go empty once the last timer is selected, and the current timer variables go empty when no timer is selected. This makes `$(stagetimer:nextTimerId)` usable to detect the end of the rundown, for example to loop back to the first timer or stop playback. ([#20](https://github.com/bitfocus/companion-module-stagetimerio-api/issues/20))
- Fixes `$(stagetimer:currentTimerDurationAsMs)`, `$(stagetimer:nextTimerDurationAsMs)`, `$(stagetimer:currentTimerAppearance)`, and `$(stagetimer:nextTimerAppearance)` showing `$NA` instead of an empty value when no timer is set.

## v2.6.0

New features:
- Adds variables for the message currently showing on the viewer:
  - `$(stagetimer:currentMessageId)` - Message ID
  - `$(stagetimer:currentMessageText)` - Message text
  - `$(stagetimer:currentMessageColor)` - Message color
  - The variables are empty while no message is showing.

Fixes:
- Fixes targeting a timer by ID in the `Timer: Start`, `Timer: Stop`, `Timer: Toggle playback`, `Timer: Reset`, and `Timer: Update timer` actions. The `Timer ID` field now supports variables (e.g. `$(stagetimer:currentTimerId)`), and the `Timer index` field can be left blank. Previously the index was always sent alongside the ID, which the API rejects, so the action did nothing.
- Adds variable support to the `Message ID` field of the message actions.

Changes:
- The `Timer index` and `Message index` fields are now text inputs (instead of number inputs) so they can be cleared and accept variables. Existing buttons keep working unchanged.
- When both an index and an ID are set, the ID now takes precedence instead of the request failing.

## v2.5.0

New features:
- Adds a `Fullscreen` checkbox option to the `Message: Show` and `Message: Toggle visibility` actions. Enabling it shows the message in fullscreen mode, covering all other output elements (sent as `focus=true` to the API). This matches the renamed "Fullscreen" mode in the Stagetimer UI.

Changes:
- Marks `Viewer: Enable focus mode`, `Viewer: Disable focus mode`, and `Viewer: Toggle focus mode` as `(legacy)`. Prefer `Message: Show` with the `Fullscreen` option going forward. Existing buttons using these actions continue to work.
- Removes the `Toggle focus mode` preset. The underlying actions remain available.

## v2.4.0

New features:
- Adds `Utility: Switch room` action for dynamic room switching. Allows changing the active room on-the-fly using a team API key, without needing multiple connections or manual config edits. Supports variables in the Room ID field.
- Adds `Connected` boolean feedback to indicate when the module is connected to a room.

## v2.3.2

Fixes:
- Accept new JWT API keys in addition to legacy hex keys.

## v2.3.1

Internal:
- Removes `@stagetimerio/shared` and `@stagetimerio/timeutils` dependencies by inlining the required utilities into `src/timeutils/` and `src/utils/` folders. This eliminates the need for GitHub Packages registry access.
- Restores the standard Bitfocus reusable workflow for CI checks.

Fixes:
- Fixes information text not rendering HTML in module settings.

## v2.3.0

New features:
- Adds ON AIR mode support with new actions and feedback:
  - `Viewer: Enable ON AIR` - Enable ON AIR mode in the room
  - `Viewer: Disable ON AIR` - Disable ON AIR mode in the room
  - `Viewer: Toggle ON AIR` - Toggle ON AIR mode in the room
  - New feedback `ON AIR mode` to indicate when ON AIR is active
  - New preset button for toggling ON AIR mode
- Adds timer labels support:
  - New options in `Create Timer` and `Update Timer` actions to set up to 3 labels with custom names and colors
  - New variables for current timer labels:
    - `$(stagetimer:currentTimerLabels)` - Labels (comma-separated)
    - `$(stagetimer:currentTimerLabel1)` - Label 1
    - `$(stagetimer:currentTimerLabel2)` - Label 2
    - `$(stagetimer:currentTimerLabel3)` - Label 3
  - New variables for next timer labels:
    - `$(stagetimer:nextTimerLabels)` - Labels (comma-separated)
    - `$(stagetimer:nextTimerLabel1)` - Label 1
    - `$(stagetimer:nextTimerLabel2)` - Label 2
    - `$(stagetimer:nextTimerLabel3)` - Label 3

Fixes:
- Enables sticky session cookie support for improved connection reliability with load-balanced servers.

## v2.2.1

- Fixes new accepted alphabet for room IDs.
- Fixes handling of empty `current_timer` and `next_timer` socket events.

## v2.2.0: Adds reset action and multiple variables

New features:
- Adds action `Transport: Reset`: Reset or restart the currently highlighted timer, utilizing the new `/reset` API endpoint. (Resolves #11 and #14)
- Handles new socket events `current_timer` and `next_timer`. See https://stagetimer.io/changelog/#version-213. 
- Adds new variables for the time display. The time display is equal to the Stagetimer output, taking [timer appearance](https://stagetimer.io/docs/using-timers/#timer-appearances) into account ([Docs](https://stagetimer.io/docs/viewer/#3-timer)). (Resolves  #12)
  - `$(stagetimer:timeDisplay)` - Time Display
  - `$(stagetimer:timeDisplayHours)` - Time Display (hours)
  - `$(stagetimer:timeDisplayMinutes)` - Time Display (minutes)
  - `$(stagetimer:timeDisplaySeconds)` - Time Display (seconds)
- Adds some variable about the current timer:
  - `$(stagetimer:currentTimerStartTime12h)` - Hard start time (12h format, [Docs](https://stagetimer.io/docs/using-timers/#using-the-start-time-properly))
  - `$(stagetimer:currentTimerStartTime24h)`- Hard start time (24h format, [Docs](https://stagetimer.io/docs/using-timers/#using-the-start-time-properly))
- Adds all new variables about the next timer:
  - `$(stagetimer:nextTimerId)` - Timer ID
  - `$(stagetimer:nextTimerName)` - Timer name
  - `$(stagetimer:nextTimerSpeaker)` - Timer speaker
  - `$(stagetimer:nextTimerNotes)` - Timer notes
  - `$(stagetimer:nextTimerAppearance)` – Timer appearance ([Docs](https://stagetimer.io/docs/using-timers/#timer-appearances))
  - `$(stagetimer:nextTimerStartTime12h)` - Hard start time (12h format, [Docs](https://stagetimer.io/docs/using-timers/#using-the-start-time-properly))
  - `$(stagetimer:nextTimerStartTime24h)`- Hard start time (24h format, [Docs](https://stagetimer.io/docs/using-timers/#using-the-start-time-properly))
  - `$(stagetimer:nextTimerDuration)` - Timer duration
  - `$(stagetimer:nextTimerDurationAsMs)` - Timer duration (ms)

## v2.1.0: Adds "Create Timer" and "Create Message" presets

Implements enhancements to the stagetimer.io API v1:
  - New timer endpoints added: `/create_timer`, `/update_timer`, `/delete_timer`
  - New timer properties: `start_time`, `start_date`, `finish_time`, `finish_date`, `appearance`, `trigger`, `type`.
  - `start_time` and `finish_time` allow setting hard start and finish times for cues, supporting both date and time-based scheduling.
  - `appearance`, `trigger`, and `type` properties provide additional control over timer behavior and display.
  - New message endpoints added: `/create_message`, `/update_message`, `/delete_message`
  - Enhanced flexibility in message management with the updated `/hide_message` endpoint, allowing hiding messages without specific arguments.
  - Full API documentation: https://stagetimer.io/docs/api-v1/
  - Full companion module documentation: https://stagetimer.io/docs/integration-with-streamdeck-companion/

## v2.0.0 (2023-07-05)

New Stagetimer.io module for Companion, rewritten from scratch for Companion v3.
Uses the new Stagetimer.io API v1.

## v1.0.0 (2021-11-16)

Initial version of Stagetimer.io module for Companion.
