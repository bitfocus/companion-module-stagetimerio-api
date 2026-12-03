import { describe, test } from 'node:test'
import { deepEqual, equal, throws } from 'node:assert/strict'

import { assignTruthyOptionsToParams, loadActions, messageIndexOrVariableRegex, normalizeWholeNumberParams, resolveTargetParams, timerIndexOrVariableRegex, wholeNumberOrVariableRegex } from '../src/actions.js'
import { UpgradeScripts, durationFieldsToText, wrapUpFieldsToText } from '../src/upgrades.js'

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

describe('actions.normalizeWholeNumberParams', () => {
  test('turns text into whole numbers', () => {
    const params = { hours: '1', minutes: ' 30 ', seconds: 0, wrap_up_yellow: '90', wrap_up_red: '0', name: 'x' }
    normalizeWholeNumberParams(params)
    deepEqual(params, { hours: 1, minutes: 30, seconds: 0, wrap_up_yellow: 90, wrap_up_red: 0, name: 'x' })
  })

  test('drops blank values', () => {
    const params = { hours: '', minutes: '10', wrap_up_red: ' ' }
    normalizeWholeNumberParams(params)
    deepEqual(params, { minutes: 10 })
  })

  test('rejects values that are not whole numbers of 0 or more', () => {
    throws(() => normalizeWholeNumberParams({ minutes: 'abc' }), /Invalid minutes/)
    throws(() => normalizeWholeNumberParams({ seconds: '-5' }), /Invalid seconds/)
    throws(() => normalizeWholeNumberParams({ hours: '1.5' }), /Invalid hours/)
    throws(() => normalizeWholeNumberParams({ minutes: '$(internal:unknown)' }), /Invalid minutes/)
    throws(() => normalizeWholeNumberParams({ wrap_up_yellow: '-1' }), /Invalid wrap_up_yellow/)
    for (const odd of ['0x10', '1e3', '0b11', '+7', '10.0']) {
      throws(() => normalizeWholeNumberParams({ seconds: odd }), /Invalid seconds/, odd)
    }
  })
})

describe('upgrades.durationFieldsToText', () => {
  test('stores old number values as text on create/update timer actions', () => {
    const actions = [
      { id: 'a', controlId: 'c', actionId: 'update_timer', options: { hours: 0, minutes: 10, seconds: 0 } },
      { id: 'b', controlId: 'c', actionId: 'create_timer', options: { hours: '1', minutes: '2', seconds: '3' } },
      { id: 'd', controlId: 'c', actionId: 'add_time', options: { amount: '1m' } },
    ]
    const result = durationFieldsToText({ currentConfig: {} }, { config: null, secrets: null, actions, feedbacks: [] })
    deepEqual(result.updatedActions.map((a) => a.id), ['a'])
    deepEqual(result.updatedActions[0].options, { hours: '0', minutes: '10', seconds: '0' })
  })
})

describe('upgrades.wrapUpFieldsToText', () => {
  const upgrade = (actions) => wrapUpFieldsToText({ currentConfig: {} }, { config: null, secrets: null, actions, feedbacks: [] })

  test('stores old number values as text, and leaves the duration fields to the earlier script', () => {
    const actions = [
      { id: 'a', controlId: 'c', actionId: 'create_timer', options: { hours: 0, wrap_up_yellow: 60, wrap_up_red: 15 } },
      { id: 'b', controlId: 'c', actionId: 'update_timer', options: { wrap_up_yellow: '$(internal:custom_y)', wrap_up_red: '' } },
    ]
    const result = upgrade(actions)
    deepEqual(result.updatedActions.map((a) => a.id), ['a'])
    deepEqual(result.updatedActions[0].options, { hours: 0, wrap_up_yellow: '60', wrap_up_red: '15' })
  })

  test('the duration script leaves the wrap-up fields alone', () => {
    const actions = [{ id: 'a', controlId: 'c', actionId: 'create_timer', options: { wrap_up_yellow: 60, wrap_up_red: 15 } }]
    const result = durationFieldsToText({ currentConfig: {} }, { config: null, secrets: null, actions, feedbacks: [] })
    deepEqual(result.updatedActions, [])
  })

  test('the scripts stay in release order', () => {
    deepEqual(UpgradeScripts, [durationFieldsToText, wrapUpFieldsToText])
  })
})

/** Loads the action definitions into a fake instance that records API calls and logs */
function fakeInstance () {
  const instance = {
    config: {},
    definitions: {},
    sent: [],
    logs: [],
    apiClient: { send: async (actionId, params) => { instance.sent.push({ actionId, params }); return { message: 'ok' } } },
    log: (level, text) => instance.logs.push({ level, text }),
    setActionDefinitions: (definitions) => { instance.definitions = definitions },
    variables: {},
    feedbackChecks: [],
    setVariableValues: (values) => Object.assign(instance.variables, values),
    checkFeedbacks: (...ids) => instance.feedbackChecks.push(...ids),
  }
  loadActions(instance)
  return instance
}

describe('actions: create/update timer durations', () => {
  test('hours, minutes, seconds and wrap-ups are textinputs with useVariables, so Companion 4.1+ resolves variables in them', () => {
    const { definitions } = fakeInstance()
    for (const actionId of ['create_timer', 'update_timer']) {
      for (const key of ['hours', 'minutes', 'seconds', 'wrap_up_yellow', 'wrap_up_red']) {
        const field = definitions[actionId].options.find((option) => option.id === key)
        deepEqual([field.type, field.useVariables, field.regex], ['textinput', true, wholeNumberOrVariableRegex], `${actionId}.${key}`)
      }
    }
  })

  test('resolved values are sent as numbers, blank ones are left out', async () => {
    const instance = fakeInstance()
    await instance.definitions.update_timer.callback({ actionId: 'update_timer', options: { index: '2', hours: '', minutes: '5', seconds: '30' } })
    deepEqual(instance.sent, [{ actionId: 'update_timer', params: { index: '2', minutes: 5, seconds: 30 } }])
  })

  test('create timer sends the preset defaults as numbers', async () => {
    const instance = fakeInstance()
    await instance.definitions.create_timer.callback({ actionId: 'create_timer', options: { hours: '0', minutes: '10', seconds: '0', wrap_up_yellow: '60', wrap_up_red: '15' } })
    deepEqual(instance.sent[0].params, { hours: 0, minutes: 10, seconds: 0, wrap_up_yellow: 60, wrap_up_red: 15 })
  })

  test('a value that is not a whole number logs an error and sends nothing', async () => {
    const instance = fakeInstance()
    await instance.definitions.update_timer.callback({ actionId: 'update_timer', options: { index: '1', minutes: '$NA' } })
    deepEqual(instance.sent, [])
    deepEqual(instance.logs.filter((l) => l.level === 'error').map((l) => /Invalid minutes/.test(l.text)), [true])
  })
})

describe('actions.wholeNumberOrVariableRegex', () => {
  // Companion's `/pattern/flags` string format
  const [, pattern, flags] = wholeNumberOrVariableRegex.match(/^\/(.*)\/([a-z]*)$/)
  const regex = new RegExp(pattern, flags)

  test('accepts blank, digits and a single variable', () => {
    for (const ok of ['', '0', '10', ' 90 ', '$(internal:custom_minutes)', '$(this:page)', '$(stagetimer:currentTimerId)']) {
      equal(regex.test(ok), true, ok)
    }
  })

  test('rejects text, signs, decimals and numbers mixed with text', () => {
    for (const bad of ['1asd', '15wefwefewf', 'abc', '-5', '1.5', '0x10', '1e3', '$NA', '1$(internal:x)', '$(a)$(b)']) {
      equal(regex.test(bad), false, bad)
    }
  })
})

describe('actions: (Default) dropdowns', () => {
  test('the Create timer preset options do not send the (Default) choices', async () => {
    const instance = fakeInstance()
    const options = { hours: '0', minutes: '10', seconds: '0', wrap_up_yellow: '60', wrap_up_red: '0', appearance: 0, type: 0, trigger: 0 }
    await instance.definitions.create_timer.callback({ actionId: 'create_timer', options })
    deepEqual(instance.sent, [{ actionId: 'create_timer', params: { hours: 0, minutes: 10, seconds: 0, wrap_up_yellow: 60, wrap_up_red: 0 } }])
  })

  test('a chosen value is sent', async () => {
    const instance = fakeInstance()
    await instance.definitions.update_timer.callback({ actionId: 'update_timer', options: { index: '1', appearance: 'COUNTUP', type: 0, trigger: 'LINKED' } })
    deepEqual(instance.sent[0].params, { index: '1', appearance: 'COUNTUP', trigger: 'LINKED' })
  })

  test('Create message does not send the (Default) color', async () => {
    const instance = fakeInstance()
    await instance.definitions.create_message.callback({ actionId: 'create_message', options: { text: 'Hi', color: 0 } })
    await instance.definitions.create_message.callback({ actionId: 'create_message', options: { text: 'Hi', color: 'red' } })
    deepEqual(instance.sent.map((s) => s.params), [{ text: 'Hi' }, { text: 'Hi', color: 'red' }])
  })
})

describe('actions: Update timer leaves empty fields alone', () => {
  const empty = { name: '', speaker: '', notes: '', start_time: '', finish_time: '' }

  test('empty text fields are not sent, so the timer keeps its values', async () => {
    const instance = fakeInstance()
    await instance.definitions.update_timer.callback({ actionId: 'update_timer', options: { index: '2', ...empty, minutes: '10', clear_empty: false } })
    deepEqual(instance.sent[0].params, { index: '2', minutes: 10 })
  })

  test('with Clear empty fields on, empty text fields are sent to clear them', async () => {
    const instance = fakeInstance()
    await instance.definitions.update_timer.callback({ actionId: 'update_timer', options: { index: '2', ...empty, name: 'Keynote', clear_empty: true } })
    deepEqual(instance.sent[0].params, { index: '2', name: 'Keynote', speaker: '', notes: '', start_time: '', finish_time: '' })
  })

  test('a new Update timer button starts with empty duration and wrap-up fields, Create timer keeps its defaults', () => {
    const { definitions } = fakeInstance()
    const defaults = (actionId) => Object.fromEntries(definitions[actionId].options
      .filter((o) => ['hours', 'minutes', 'seconds', 'wrap_up_yellow', 'wrap_up_red', 'clear_empty'].includes(o.id))
      .map((o) => [o.id, o.default]))
    deepEqual(defaults('update_timer'), { hours: '', minutes: '', seconds: '', wrap_up_yellow: '', wrap_up_red: '', clear_empty: false })
    deepEqual(defaults('create_timer'), { hours: '0', minutes: '10', seconds: '0', wrap_up_yellow: '60', wrap_up_red: '15' })
  })
})

/** Turns Companion's `/pattern/flags` string into a RegExp */
function companionRegex (str) {
  const [, pattern, flags] = str.match(/^\/(.*)\/([a-z]*)$/)
  return new RegExp(pattern, flags)
}

describe('actions: index fields', () => {
  test('every index field has the regex for its kind', () => {
    const { definitions } = fakeInstance()
    let timerFields = 0
    let messageFields = 0
    for (const [actionId, def] of Object.entries(definitions)) {
      for (const field of def.options || []) {
        if (field.id !== 'index') continue
        const isTimer = field.label === 'Timer index'
        equal(field.regex, isTimer ? timerIndexOrVariableRegex : messageIndexOrVariableRegex, actionId)
        if (isTimer) timerFields++
        else messageFields++
      }
    }
    equal(timerFields > 0 && messageFields > 0, true)
  })

  test('timer index: accepts blank, cue numbers, group cues and variables', () => {
    const regex = companionRegex(timerIndexOrVariableRegex)
    for (const ok of ['', '1', ' 12 ', '2.1', '10.10', '$(internal:cue)', '$(this:page).1', '2.$(internal:x)', '$(a).$(b)']) {
      equal(regex.test(ok), true, ok)
    }
    for (const bad of ['0', '01', '2.0', '1.', '.1', '1.2.3', '-1', '1.5e2', 'abc', '1a', '$(a)$(b)', '1$(a)']) {
      equal(regex.test(bad), false, bad)
    }
  })

  test('message index: accepts blank, whole numbers from 1 and a variable', () => {
    const regex = companionRegex(messageIndexOrVariableRegex)
    for (const ok of ['', '1', ' 3 ', '$(internal:msg)']) equal(regex.test(ok), true, ok)
    for (const bad of ['0', '01', '2.1', '-1', 'abc', '1a', '$(a)$(b)']) equal(regex.test(bad), false, bad)
  })
})

describe('actions: dropdown labels', () => {
  const firstChoices = (definitions, actionId) => Object.fromEntries(definitions[actionId].options
    .filter((o) => o.type === 'dropdown')
    .map((o) => [o.id, o.choices[0]]))

  test('Update timer reads (Unchanged), Create timer and Create message read (Default)', () => {
    const { definitions } = fakeInstance()
    const unchanged = { id: 0, label: '(Unchanged)' }
    const dflt = { id: 0, label: '(Default)' }
    deepEqual(firstChoices(definitions, 'update_timer'), { appearance: unchanged, type: unchanged, trigger: unchanged })
    deepEqual(firstChoices(definitions, 'create_timer'), { appearance: dflt, type: dflt, trigger: dflt })
    deepEqual(firstChoices(definitions, 'create_message'), { color: dflt })
  })
})
