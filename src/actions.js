import { messageColorDropdownOptions, roomIdRegExp, timerAppearanceDropdownOptions, timerAppearances, timerTriggers, timerTriggersDropdownOptions, timerTypes, timerTypesDropdownOptions } from './config.js'

/**
 * Enum of Action IDs allowed by Stagetimer.io API (v1)
 *
 * @readonly
 * @enum {string}
 */
export const actionIdType = {
  // Auth and status
  test_auth: 'test_auth',
  get_status: 'get_status',
  get_room: 'get_room',

  // Transport
  start: 'start',
  stop: 'stop',
  start_or_stop: 'start_or_stop',
  reset: 'reset',
  next: 'next',
  previous: 'previous',
  add_time: 'add_time',
  subtract_time: 'subtract_time',
  jump: 'jump',

  // Viewer
  start_flashing: 'start_flashing',
  stop_flashing: 'stop_flashing',
  enable_blackout: 'enable_blackout',
  disable_blackout: 'disable_blackout',
  toggle_blackout: 'toggle_blackout',
  enable_focus: 'enable_focus',
  disable_focus: 'disable_focus',
  toggle_focus: 'toggle_focus',
  enable_on_air: 'enable_on_air',
  disable_on_air: 'disable_on_air',
  toggle_on_air: 'toggle_on_air',

  // Timer
  start_timer: 'start_timer',
  stop_timer: 'stop_timer',
  start_or_stop_timer: 'start_or_stop_timer',
  reset_timer: 'reset_timer',
  get_timer: 'get_timer',
  create_timer: 'create_timer',
  update_timer: 'update_timer',

  // Message
  show_or_hide_message: 'show_or_hide_message',
  show_message: 'show_message',
  hide_message: 'hide_message',
  create_message: 'create_message',

  // Utility
  set_room: 'set_room',
}

/**
 * Dictionary of Action Input Fields ({@link SomeCompanionActionInputField})
 *
 * @type {Object.<string, SomeCompanionActionInputField[]>}
 */
const actionOptions = {
  room: [
    {
      id: 'room_id',
      type: 'textinput',
      label: 'Room ID',
      useVariables: true,
      minLength: 1,
      // Lower case and surrounding spaces are fine: switchRoom() trims and upper-cases the ID, then checks it
      regex: '/^\\s*[A-Za-z0-9]{8}\\s*$/',
      tooltip: 'The 8-character Room ID to switch to.',
    },
  ],
  autostart: [
    {
      id: 'autostart',
      type: 'checkbox',
      label: 'Autostart',
      default: false,
      tooltip: 'Set to `true` to automatically start the timer after the action is triggered.',
    },
  ],
  amount: [
    {
      id: 'amount',
      type: 'textinput',
      label: 'Amount',
      default: '1m',
      minLength: 1,
      tooltip: 'An amount of time specified by a number followed by a divison of time. Eg. `5s` for 5 seconds, `10m` for 10 minutes, etc.',
    },
  ],
  milliseconds: [
    {
      id: 'milliseconds',
      type: 'number',
      label: 'Milliseconds',
      default: 10000,
      min: -86400000,
      max: 86400000,
      tooltip: 'Positive values jump forward, negative values jump back. Eg. `10000` jumps 10 seconds forward, `-10000` jumps 10 seconds back.',
    },
  ],
  count: [
    {
      id: 'count',
      type: 'number',
      label: 'Count',
      default: 3,
      min: 1,
      max: 999,
      tooltip: 'Number of times to repeat the action. Accepted numbers: 1 - 999.',
    },
  ],
  timer: [
    {
      id: 'index',
      type: 'textinput',
      label: 'Timer index',
      default: '1',
      useVariables: true,
      tooltip: 'Index of a timer to target in a room. Note: Index is not zero-based, it starts at 1. Example: To target the second timer from the top, set `index=2`. Leave blank when targeting a timer by ID.',
    },
    {
      id: 'timer_id',
      type: 'textinput',
      label: 'Timer ID',
      useVariables: true,
      tooltip: 'The ID of the timer you want to target. Takes precedence over the timer index. Tip: Use `$(stagetimer:currentTimerId)` to target the currently selected timer.',
    },
  ],
  timerUpdate: [
    {
      id: 'clear_empty',
      type: 'checkbox',
      label: 'Clear empty Name, Speaker and Notes',
      default: false,
      tooltip: 'Empty text fields leave the timer unchanged. Check this to clear the timer\'s Name, Speaker and Notes when these fields are empty.',
    },
  ],
  timerCreate: [
    {
      id: 'name',
      type: 'textinput',
      label: 'Name',
      tooltip: 'Name of the timer.',
    },
    {
      id: 'speaker',
      type: 'textinput',
      label: 'Speaker',
      tooltip: 'Used to identify speakers.',
    },
    {
      id: 'notes',
      type: 'textinput',
      label: 'Notes',
      tooltip: 'Notes related to the timer or speaker.',
    },
    {
      id: 'hours',
      type: 'number',
      label: 'Hours',
      default: 0,
      min: 0,
      max: 999,
      clampValues: true,
      tooltip: 'Duration (hours).',
    },
    {
      id: 'minutes',
      type: 'number',
      label: 'Minutes',
      default: 10,
      min: 0,
      max: 59,
      clampValues: true,
      tooltip: 'Duration (minutes).',
      expressionDescription: 'Values above 59 are capped at 59. Put longer durations in Hours.',
    },
    {
      id: 'seconds',
      type: 'number',
      label: 'Seconds',
      default: 0,
      min: 0,
      max: 59,
      clampValues: true,
      tooltip: 'Duration (seconds).',
      expressionDescription: 'Values above 59 are capped at 59. Put longer durations in Minutes.',
    },
    {
      id: 'wrap_up_yellow',
      type: 'number',
      label: 'Wrap up, yellow',
      default: 60,
      min: 0,
      max: 9999,
      tooltip: 'Yellow wrap-up time (in seconds from the end).',
    },
    {
      id: 'wrap_up_red',
      type: 'number',
      label: 'Wrap up, red',
      default: 15,
      min: 0,
      max: 9999,
      tooltip: 'Red wrap-up time (in seconds from the end).',
    },
    {
      id: 'labels_header',
      type: 'static-text',
      label: 'Labels:',
      value: 'Colored tags visible on the controller page.',
    },
    {
      id: 'label1_name',
      type: 'textinput',
      label: 'Label 1 name',
      tooltip: 'Name of the first label.',
    },
    {
      id: 'label1_color',
      type: 'textinput',
      label: 'Label 1 color',
      tooltip: 'Color of the first label in hexadecimal format (e.g., #F44336).',
    },
    {
      id: 'label2_name',
      type: 'textinput',
      label: 'Label 2 name',
      tooltip: 'Name of the second label.',
    },
    {
      id: 'label2_color',
      type: 'textinput',
      label: 'Label 2 color',
      tooltip: 'Color of the second label in hexadecimal format (e.g., #4CAF50).',
    },
    {
      id: 'label3_name',
      type: 'textinput',
      label: 'Label 3 name',
      tooltip: 'Name of the third label.',
    },
    {
      id: 'label3_color',
      type: 'textinput',
      label: 'Label 3 color',
      tooltip: 'Color of the third label in hexadecimal format (e.g., #2196F3).',
    },
    {
      id: 'advanced',
      type: 'static-text',
      label: 'Advanced options:',
      value: 'The settings below are for advanced timer configuration.',
    },
    {
      id: 'appearance',
      type: 'dropdown',
      label: 'Timer appearance',
      tooltip: `Defines how the timer is displayed. See the "Timer Appearances" page in the docs. Default: ${timerAppearances.COUNTDOWN}`,
      choices: timerAppearanceDropdownOptions,
      default: 0,
    },
    {
      id: 'type',
      type: 'dropdown',
      label: 'Timer type',
      tooltip: `Defines the type of timer, ie. how runtime length is handled. See the "Timer Types" page in the docs. Default: ${timerTypes.DURATION}`,
      choices: timerTypesDropdownOptions,
      default: 0,
    },
    {
      id: 'trigger',
      type: 'dropdown',
      label: 'Timer trigger',
      tooltip: `Defines how the timer is triggered (started). See the "Timer Triggers" page in the docs. Default: ${timerTriggers.MANUAL}`,
      choices: timerTriggersDropdownOptions,
      default: 0,
    },
    {
      id: 'start_time',
      type: 'textinput',
      label: 'Start time',
      tooltip: 'Set a hard start time for this cue. Required when `trigger=LINKED` and `trigger=SCHEDULED`, but optional for `trigger=MANUAL`',
    },
    {
      id: 'start_time_uses_date',
      type: 'checkbox',
      label: 'Start time uses date',
      default: false,
      tooltip: 'Determines if the date-part of `start_time` is being used. If `true`, then the the full date is used (e.g. 11 am on Oct 6). But if `false`, the start date is interpreted as today and the date part ignored (e.g. 11 am today).',
    },
    {
      id: 'finish_time',
      type: 'textinput',
      label: 'Finish time',
      tooltip: 'Finish time for the cue. Required when `type=FINISH_TIME`, otherwise ignored.',
    },
    {
      id: 'finish_time_uses_date',
      type: 'checkbox',
      label: 'Finish time uses date',
      default: false,
      tooltip: 'Determines if the date-part of `finish_time` is being used. If `true`, then the the full date is used (e.g. 11 am on Oct 6). But if `false`, the start date is interpreted as today and the date part ignored (e.g. 11 am today).',
    },
  ],
  message: [
    {
      id: 'index',
      type: 'textinput',
      label: 'Message index',
      default: '',
      useVariables: true,
      tooltip: 'Index of a message to target in a room. Note: Index is not zero-based, it starts at 1. Example: To target the second message from the top, set `index=2`. Leave blank to target active or first message.',
    },
    {
      id: 'message_id',
      type: 'textinput',
      label: 'Message ID',
      useVariables: true,
      tooltip: 'The ID of the message you want to target. Takes precedence over the message index.',
    },
  ],
  messageShow: [
    {
      id: 'index',
      type: 'textinput',
      label: 'Message index',
      default: '',
      useVariables: true,
      tooltip: 'Index of a message to target in a room. Note: Index is not zero-based, it starts at 1. Example: To target the second message from the top, set `index=2`. Leave blank to target active or first message.',
    },
    {
      id: 'message_id',
      type: 'textinput',
      label: 'Message ID',
      useVariables: true,
      tooltip: 'The ID of the message you want to target. Takes precedence over the message index.',
    },
    {
      id: 'focus',
      type: 'checkbox',
      label: 'Fullscreen',
      default: false,
      tooltip: 'Show the message in fullscreen mode, covering all other output elements.',
    },
  ],
  messageCreate: [
    {
      id: 'text',
      type: 'textinput',
      label: 'Message text',
      tooltip: 'Text content of the message.',
    },
    {
      id: 'color',
      type: 'dropdown',
      label: 'Text color',
      tooltip: 'Choose a text color for the message. Default: white',
      choices: messageColorDropdownOptions,
      default: 0,
    },
    {
      id: 'bold',
      type: 'checkbox',
      label: 'Bold text',
      default: false,
      tooltip: 'Check to make the message text bold.',
    },
    {
      id: 'uppercase',
      type: 'checkbox',
      label: 'Uppercase text',
      default: false,
      tooltip: 'Check to make the message text uppercase.',
    },
  ],
}


/**
 * @param { ModuleInstance } instance
 * @returns {void}
*/
export function loadActions (instance) {

  const actionCallback = sendActionToApi.bind(instance)

  /** @type {CompanionActionDefinitions} */
  const all_actions = {

    // Transport actions
    [actionIdType.start]: {
      name: 'Transport: Start',
      description: 'Start or resume the selected timer',
      options: [],
      callback: actionCallback,
    },
    [actionIdType.stop]: {
      name: 'Transport: Stop',
      description: 'Stop the selected timer',
      options: [],
      callback: actionCallback,
    },
    [actionIdType.start_or_stop]: {
      name: 'Transport: Start/stop',
      description: 'Start/stop the selected timer',
      options: [],
      callback: actionCallback,
    },
    [actionIdType.reset]: {
      name: 'Transport: Reset',
      description: 'Reset or restart the selected timer',
      options: actionOptions.autostart,
      callback: actionCallback,
    },
    [actionIdType.next]: {
      name: 'Transport: Next',
      description: 'Select the next timer in the list',
      options: actionOptions.autostart,
      callback: actionCallback,
    },
    [actionIdType.previous]: {
      name: 'Transport: Previous',
      description: 'Reset the selected timer in the room if it is running. If the selected timer is not running, select the previous timer in the list. Optionally, you can automatically start the previous timer once it\'s selected.',
      options: actionOptions.autostart,
      callback: actionCallback,
    },
    [actionIdType.add_time]: {
      name: 'Transport: Add time',
      description: 'Add an amount of time to the selected timer in the room.',
      options: actionOptions.amount,
      callback: actionCallback,
    },
    [actionIdType.subtract_time]: {
      name: 'Transport: Subtract time',
      description: 'Subtract an amount of time from the selected timer in the room.',
      options: actionOptions.amount,
      callback: actionCallback,
    },
    [actionIdType.jump]: {
      name: 'Transport: Jump playhead',
      description: 'Jump the playhead of the selected timer forward or back. The duration does not change. It cannot jump back past the start of the timer. If it would, the timer does not move.',
      options: actionOptions.milliseconds,
      callback: actionCallback,
    },

    // Viewer actions
    [actionIdType.start_flashing]: {
      name: 'Viewer: Flash the screen',
      description: 'Flashes the screen in the room. Can be used to grab the attention of speakers.',
      options: actionOptions.count,
      callback: actionCallback,
    },
    [actionIdType.stop_flashing]: {
      name: 'Viewer: Stop flashing',
      description: 'Stops any flashing timers and message on the screen.',
      options: [],
      callback: actionCallback,
    },
    [actionIdType.enable_blackout]: {
      name: 'Viewer: Enable blackout mode',
      description: 'Enable blackout mode in the room',
      options: [],
      callback: actionCallback,
    },
    [actionIdType.disable_blackout]: {
      name: 'Viewer: Disable blackout mode',
      description: 'Disable blackout mode in the room',
      options: [],
      callback: actionCallback,
    },
    [actionIdType.toggle_blackout]: {
      name: 'Viewer: Toggle blackout mode',
      description: 'Toggle (enable/disable) blackout mode in the room',
      options: [],
      callback: actionCallback,
    },
    [actionIdType.enable_focus]: {
      name: 'Viewer: Enable focus mode (legacy)',
      description: 'Legacy: Use "Message: Show" with the "Fullscreen" option instead. Enables focus mode in the room.',
      options: [],
      callback: actionCallback,
    },
    [actionIdType.disable_focus]: {
      name: 'Viewer: Disable focus mode (legacy)',
      description: 'Legacy: Use "Message: Hide" instead. Disables focus mode in the room.',
      options: [],
      callback: actionCallback,
    },
    [actionIdType.toggle_focus]: {
      name: 'Viewer: Toggle focus mode (legacy)',
      description: 'Legacy: Use "Message: Show" with the "Fullscreen" option instead. Toggles (enable/disable) focus mode in the room.',
      options: [],
      callback: actionCallback,
    },
    [actionIdType.enable_on_air]: {
      name: 'Viewer: Enable ON AIR',
      description: 'Enable ON AIR mode in the room',
      options: [],
      callback: actionCallback,
    },
    [actionIdType.disable_on_air]: {
      name: 'Viewer: Disable ON AIR',
      description: 'Disable ON AIR mode in the room',
      options: [],
      callback: actionCallback,
    },
    [actionIdType.toggle_on_air]: {
      name: 'Viewer: Toggle ON AIR',
      description: 'Toggle (enable/disable) ON AIR mode in the room',
      options: [],
      callback: actionCallback,
    },

    // Timer actions
    [actionIdType.start_timer]: {
      name: 'Timer: Start',
      description: 'Start or resume a specific timer in the room',
      options: actionOptions.timer,
      callback: actionCallback,
    },
    [actionIdType.stop_timer]: {
      name: 'Timer: Stop',
      description: 'Stop a specific timer in the room',
      options: actionOptions.timer,
      callback: actionCallback,
    },
    [actionIdType.start_or_stop_timer]: {
      name: 'Timer: Toggle playback',
      description: 'Toggle (start/stop) a specific timer in the room',
      options: actionOptions.timer,
      callback: actionCallback,
    },
    [actionIdType.reset_timer]: {
      name: 'Timer: Reset',
      description: 'Reset a specific timer to original duration',
      options: actionOptions.timer,
      callback: actionCallback,
    },
    [actionIdType.create_timer]: {
      name: 'Timer: Create new timer',
      description: 'Create a new timer in the room',
      options: actionOptions.timerCreate,
      callback: actionCallback,
    },
    [actionIdType.update_timer]: {
      name: 'Timer: Update timer',
      description: 'Update an existing timer in the room',
      options: [...actionOptions.timer, ...actionOptions.timerUpdate, ...actionOptions.timerCreate],
      callback: actionCallback,
    },

    // Message actions
    [actionIdType.show_message]: {
      name: 'Message: Show',
      description: 'Show a message in the room. Enable "Fullscreen" to cover all other output elements.',
      options: actionOptions.messageShow,
      callback: actionCallback,
    },
    [actionIdType.hide_message]: {
      name: 'Message: Hide',
      description: 'Hide a message in the room',
      options: actionOptions.message,
      callback: actionCallback,
    },
    [actionIdType.show_or_hide_message]: {
      name: 'Message: Toggle visibility',
      description: 'Show/hide a message in the room. When showing, enable "Fullscreen" to cover all other output elements.',
      options: actionOptions.messageShow,
      callback: actionCallback,
    },
    [actionIdType.create_message]: {
      name: 'Message: Create new message',
      description: 'Create a new message in the room',
      options: actionOptions.messageCreate,
      callback: actionCallback,
    },

    // Developer and utility actions
    [actionIdType.set_room]: {
      name: 'Utility: Switch room',
      description: 'Change the active room. Requires a team API key that has access to the target room. The module will reconnect to the new room.',
      options: actionOptions.room,
      callback: switchRoom.bind(instance),
    },
    [actionIdType.test_auth]: {
      name: 'Utility: Test auth',
      description: 'Test connection and authentication',
      options: [],
      callback: actionCallback,
    },
    [actionIdType.get_status]: {
      name: 'Utility: Get status',
      description: 'Get playback status of the room',
      options: [],
      callback: actionCallback,
    },
    [actionIdType.get_room]: {
      name: 'Utility: Get room',
      description: 'Get status of the room',
      options: [],
      callback: actionCallback,
    },
  }

  instance.setActionDefinitions(all_actions)
}

/**
 * Switches the active room by updating the module config. An invalid Room ID,
 * for example from an empty variable, is logged and leaves the config unchanged.
 *
 * @this {ModuleInstance}
 * @param {CompanionActionEvent} event
 * @returns {Promise<void>}
 */
async function switchRoom ({ options }) {
  const instance = this
  const roomId = String(options.room_id ?? '').trim().toUpperCase()
  if (!roomIdRegExp.test(roomId)) {
    instance.log('warn', `Switch room: "${roomId}" is not a valid 8-character Room ID, keeping room ${instance.config.roomId}`)
    return
  }
  if (roomId === instance.config.roomId) return
  instance.log('info', `Switching room to ${roomId}`)
  const newConfig = { ...instance.config, roomId }
  instance.saveConfig(newConfig)
  await instance.configure(newConfig)
}

/**
 * Handles callbacks from Actions and calls the API client
 *
 * @this {ModuleInstance}
 * @param {CompanionActionEvent} event
 * @returns {Promise<void>}
 */
async function sendActionToApi ({ actionId, options }) {

  const instance = this

  instance.log('debug', `Action: ${actionId}`)

  if (actionId in actionIdType === false) {
    // Prevent actionId's not allowed by HTTP API
    throw new Error('Not a valid actionId')
  }

  if (!instance.apiClient) {
    throw new Error('API client not ready')
  }

  const params = assignTruthyOptionsToParams(options)

  // Make sure only one of `index` and `timer_id`/`message_id` is sent
  resolveTargetParams(params)

  // Empty text fields mean "leave unchanged", unless `clear_empty` is checked
  dropEmptyTextParams(params)

  // Convert label options to labels array format
  convertLabelsToApiFormat(params)

  try {
    const { message } = await instance.apiClient.send(actionId, params)

    instance.log('debug', `API response: ${message}`)

  } catch (error) {
    if (!(error instanceof Error)) { throw new Error(String(error), { cause: error }) }
    instance.log('error', error.toString())
  }
}

/**
 * Filters Action options ({@link CompanionOptionValues}) for falsy values,
 * so that only truthy ones are used as query params. Empty strings are kept,
 * because they are a valid value for text fields like `text` or `name`.
 *
 * @param {CompanionOptionValues} options
 * @returns {object}
 */
export function assignTruthyOptionsToParams (options) {
  return Object.fromEntries(
    // Note: != null filters both null and undefined (loose equality)
    Object.entries(options).filter(([_key, value]) => value != null && value !== false),
  )
}

/**
 * The API requires either `index` OR an ID to identify a timer/message and
 * rejects requests containing both. Trims the values, drops the blank ones,
 * and lets the ID win. Modifies the params object in place.
 *
 * @param {object} params
 * @returns {void}
 */
export function resolveTargetParams (params) {
  for (const key of ['index', 'timer_id', 'message_id']) {
    if (typeof params[key] !== 'string') continue
    params[key] = params[key].trim()
    if (!params[key]) delete params[key]
  }

  if (params.timer_id || params.message_id) delete params.index
}

/** Text fields of the create and update actions that are only sent when they have a value */
const optionalTextParams = ['name', 'speaker', 'notes', 'start_time', 'finish_time', 'text']

/** Text fields that `Timer: Update timer` clears when `clear_empty` is checked */
const clearableTextParams = ['name', 'speaker', 'notes']

/**
 * Companion gives a v2 module an empty string for every empty text field, so
 * an empty field and a field the user never touched look the same. Both leave
 * the timer or message unchanged. With `clear_empty`, the empty Name, Speaker
 * and Notes are sent, and the API clears them. Modifies the params object in place.
 *
 * @param {Record<string, any>} params
 * @returns {void}
 */
export function dropEmptyTextParams (params) {
  const clearEmpty = params.clear_empty === true
  delete params.clear_empty

  for (const key of optionalTextParams) {
    if (params[key] !== '') continue
    if (clearEmpty && clearableTextParams.includes(key)) continue
    delete params[key]
  }
}

/**
 * Converts label1_name, label1_color, etc. to the API's indexed labels array format.
 * Modifies the params object in place.
 *
 * @param {object} params
 * @returns {void}
 */
function convertLabelsToApiFormat (params) {
  const labels = []

  for (let i = 1; i <= 3; i++) {
    const nameKey = `label${i}_name`
    const colorKey = `label${i}_color`

    if (params[nameKey]) {
      labels.push({
        name: params[nameKey],
        color: params[colorKey] || '#808080',
      })
    }

    // Clean up the individual label params
    delete params[nameKey]
    delete params[colorKey]
  }

  // Only add labels if there are any
  if (labels.length > 0) {
    // Convert to indexed notation for query string
    labels.forEach((label, index) => {
      params[`labels[${index}][name]`] = label.name
      params[`labels[${index}][color]`] = label.color
    })
  }
}
