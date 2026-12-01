import { describe, test } from 'node:test'
import { deepEqual } from 'node:assert/strict'

import { actionIdType, assignTruthyOptionsToParams, dropEmptyTextParams, loadActions, resolveTargetParams } from '../src/actions.js'

/** Helper mirroring what sendActionToApi() does with the action options */
function toParams (options) {
  const params = assignTruthyOptionsToParams(options)
  resolveTargetParams(params)
  return params
}

describe('actions.assignTruthyOptionsToParams', () => {
  test('filters undefined, null and false values', () => {
    deepEqual(
      assignTruthyOptionsToParams({ name: undefined, notes: null, focus: false, autostart: true, amount: '5s' }),
      { autostart: true, amount: '5s' },
    )
  })

  test('keeps empty strings, they are a valid value for text fields', () => {
    deepEqual(assignTruthyOptionsToParams({ text: '', name: '' }), { text: '', name: '' })
  })
})

describe('actions.resolveTargetParams', () => {
  test('timer ID takes precedence over index', () => {
    deepEqual(
      toParams({ index: '1', timer_id: '63f59467d68bfdeef6b3bfc3' }),
      { timer_id: '63f59467d68bfdeef6b3bfc3' },
    )
  })

  test('index is used when no timer ID is set', () => {
    deepEqual(toParams({ index: '4', timer_id: '' }), { index: '4' })
  })

  test('whitespace-only values are dropped', () => {
    deepEqual(toParams({ index: '1', timer_id: '  ' }), { index: '1' })
    deepEqual(toParams({ index: ' ', timer_id: ' abc ' }), { timer_id: 'abc' })
  })

  test('message ID takes precedence over index', () => {
    deepEqual(
      toParams({ index: '2', message_id: '63f59467d68bfdeef6b3bfc3', focus: true }),
      { message_id: '63f59467d68bfdeef6b3bfc3', focus: true },
    )
  })

  test('numeric index from actions saved with older module versions still works', () => {
    deepEqual(toParams({ index: 1, timer_id: '' }), { index: 1 })
    deepEqual(toParams({ index: 1, timer_id: 'abc' }), { timer_id: 'abc' })
  })

  test('leaves other empty text fields untouched', () => {
    deepEqual(toParams({ index: '1', name: '', notes: '' }), { index: '1', name: '', notes: '' })
  })
})

describe('actions.dropEmptyTextParams', () => {
  test('drops empty text fields, they leave the timer or message unchanged', () => {
    const params = { name: '', speaker: '', notes: '', start_time: '', finish_time: '', text: '' }
    dropEmptyTextParams(params)
    deepEqual(params, {})
  })

  test('keeps text fields with a value, including whitespace', () => {
    const params = { name: 'Keynote', notes: ' ', text: 'Wrap up' }
    dropEmptyTextParams(params)
    deepEqual(params, { name: 'Keynote', notes: ' ', text: 'Wrap up' })
  })

  test('clear_empty sends the empty Name, Speaker and Notes, and is not sent itself', () => {
    const params = { clear_empty: true, name: '', speaker: '', notes: '', start_time: '', finish_time: '' }
    dropEmptyTextParams(params)
    deepEqual(params, { name: '', speaker: '', notes: '' })
  })

  test('leaves other fields alone', () => {
    const params = { timer_id: 'abc', hours: 0, appearance: 0, label1_name: '' }
    dropEmptyTextParams(params)
    deepEqual(params, { timer_id: 'abc', hours: 0, appearance: 0, label1_name: '' })
  })
})

describe('action callbacks with v2 option values', () => {

  /**
   * Loads the action definitions into a stand-in instance, whose API client records each request.
   *
   * @returns {{ definitions: Record<string, any>, requests: Array<[string, object]>, instance: any }}
   */
  function setup () {
    const requests = []
    const instance = {
      definitions: {},
      log () {},
      setActionDefinitions (definitions) { this.definitions = definitions },
      apiClient: {
        async send (path, params) {
          requests.push([path, params])
          return { ok: true, message: 'ok' }
        },
      },
    }
    loadActions(/** @type {any} */ (instance))
    return { definitions: instance.definitions, requests, instance }
  }

  /**
   * Option values as Companion 5 passes them to a v2 module: every field of the
   * definition is present, an empty text field is '' and a static-text field is undefined.
   *
   * @param {object} definition
   * @param {object} overrides
   * @returns {object}
   */
  function v2Options (definition, overrides) {
    const options = {}
    for (const field of definition.options) {
      if (field.type === 'static-text') options[field.id] = undefined
      else if (field.type === 'textinput') options[field.id] = field.default ?? ''
      else if (field.type === 'checkbox') options[field.id] = field.default ?? false
      else options[field.id] = field.default
    }
    return { ...options, ...overrides }
  }

  test('Update timer only sends the fields that have a value', async () => {
    const { definitions, requests } = setup()
    const definition = definitions[actionIdType.update_timer]

    await definition.callback({ actionId: actionIdType.update_timer, options: v2Options(definition, { index: '', timer_id: 'abc', name: 'Keynote' }) })

    deepEqual(requests, [[actionIdType.update_timer, {
      timer_id: 'abc',
      name: 'Keynote',
      hours: 0,
      minutes: 10,
      seconds: 0,
      wrap_up_yellow: 60,
      wrap_up_red: 15,
      appearance: 0,
      type: 0,
      trigger: 0,
    }]])
  })

  test('Update timer with "Clear empty Name, Speaker and Notes" clears them', async () => {
    const { definitions, requests } = setup()
    const definition = definitions[actionIdType.update_timer]

    await definition.callback({ actionId: actionIdType.update_timer, options: v2Options(definition, { clear_empty: true }) })

    const [[, params]] = requests
    deepEqual([params.index, params.name, params.speaker, params.notes, 'clear_empty' in params, 'start_time' in params], ['1', '', '', '', false, false])
  })

  test('Create message without text does not send an empty text', async () => {
    const { definitions, requests } = setup()
    const definition = definitions[actionIdType.create_message]

    await definition.callback({ actionId: actionIdType.create_message, options: v2Options(definition, {}) })

    deepEqual(requests, [[actionIdType.create_message, { color: 0 }]])
  })

  test('every action id is still defined', () => {
    const { definitions } = setup()
    deepEqual(Object.keys(definitions).sort(), Object.values(actionIdType).filter((id) => id !== actionIdType.get_timer).sort())
  })

  test('no field uses the v1-only `required` property', () => {
    const { definitions } = setup()
    const offenders = Object.entries(definitions).flatMap(([id, def]) => def.options.filter((f) => 'required' in f).map((f) => `${id}.${f.id}`))
    deepEqual(offenders, [])
  })

  test('Switch room accepts the room IDs the callback normalizes', () => {
    const { definitions } = setup()
    const field = definitions[actionIdType.set_room].options.find((f) => f.id === 'room_id')
    const [, pattern, flags] = field.regex.match(/^\/(.*)\/([a-z]*)$/)
    const regex = new RegExp(pattern, flags)
    deepEqual(['ABCD1234', 'abcd1234', ' ABCD1234 ', 'ABC', 'ABCD12345'].map((id) => regex.test(id)), [true, true, true, false, false])
  })

  test('Switch room saves and applies the upper-cased, trimmed room ID', async () => {
    const { definitions, instance } = setup()
    instance.config = { roomId: 'AAAAAAAA', apiKey: 'k', apiUrl: 'https://api.stagetimer.io/v1/' }
    instance.saveConfig = (config) => { instance.saved = config }
    instance.configure = async (config) => { instance.configured = config }

    await definitions[actionIdType.set_room].callback({ actionId: actionIdType.set_room, options: { room_id: ' abcd1234 ' } })

    deepEqual([instance.saved.roomId, instance.configured.roomId], ['ABCD1234', 'ABCD1234'])
  })

  test('Switch room ignores an invalid Room ID and keeps the current room', async () => {
    const { definitions, instance } = setup()
    instance.config = { roomId: 'AAAAAAAA', apiKey: 'k', apiUrl: 'https://api.stagetimer.io/v1/' }
    const calls = []
    const warnings = []
    instance.saveConfig = (config) => { calls.push(['save', config.roomId]) }
    instance.configure = async (config) => { calls.push(['configure', config.roomId]) }
    instance.log = (level) => { if (level === 'warn') warnings.push(level) }

    // An empty variable, a typo, an unresolved variable and a missing value
    const invalid = ['', '   ', 'ABC123', '$(internal:custom_next_room)', undefined]
    for (const room_id of invalid) {
      await definitions[actionIdType.set_room].callback({ actionId: actionIdType.set_room, options: { room_id } })
    }

    deepEqual([calls, instance.config.roomId, warnings.length], [[], 'AAAAAAAA', invalid.length])
  })

  test('only Hours, Minutes and Seconds cap out-of-range values, the other number fields reject them', () => {
    const { definitions } = setup()
    const numberFields = Object.entries(definitions).flatMap(([id, def]) => def.options.filter((f) => f.type === 'number').map((f) => ({ key: `${id}.${f.id}`, field: f })))
    const capped = numberFields.filter(({ field }) => field.clampValues).map(({ key }) => key).sort()

    const duration = ['hours', 'minutes', 'seconds']
    const expected = [actionIdType.create_timer, actionIdType.update_timer].flatMap((id) => duration.map((f) => `${id}.${f}`)).sort()
    deepEqual(capped, expected)
  })

  test('Minutes and Seconds say in expression mode that values above 59 are capped', () => {
    const { definitions } = setup()
    for (const id of [actionIdType.create_timer, actionIdType.update_timer]) {
      const notes = definitions[id].options.filter((f) => ['minutes', 'seconds'].includes(f.id)).map((f) => [f.max, /above 59 are capped at 59/.test(f.expressionDescription ?? '')])
      deepEqual(notes, [[59, true], [59, true]], id)
    }
  })
})
