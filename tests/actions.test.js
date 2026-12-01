import { describe, test } from 'node:test'
import { deepEqual, throws } from 'node:assert/strict'

import { assignTruthyOptionsToParams, normalizeDurationParams, parseVariableOptions, resolveTargetParams } from '../src/actions.js'
import { durationFieldsToText } from '../src/upgrades.js'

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

describe('actions.parseVariableOptions', () => {
  const fields = [
    { id: 'minutes', type: 'textinput', label: 'Minutes', useVariables: true },
    { id: 'name', type: 'textinput', label: 'Name' },
  ]
  const parse = async (text) => text.replace('$(internal:custom_min)', '5')

  test('resolves variables in fields with useVariables', async () => {
    deepEqual(
      await parseVariableOptions(fields, { minutes: '$(internal:custom_min)', name: 'Keynote' }, parse),
      { minutes: '5', name: 'Keynote' },
    )
  })

  test('leaves fields without useVariables alone', async () => {
    deepEqual(
      await parseVariableOptions(fields, { minutes: '3', name: '$(internal:custom_min)' }, parse),
      { minutes: '3', name: '$(internal:custom_min)' },
    )
  })
})

describe('actions.normalizeDurationParams', () => {
  test('turns text into whole numbers', () => {
    const params = { hours: '1', minutes: ' 30 ', seconds: 0, name: 'x' }
    normalizeDurationParams(params)
    deepEqual(params, { hours: 1, minutes: 30, seconds: 0, name: 'x' })
  })

  test('drops blank values', () => {
    const params = { hours: '', minutes: '10' }
    normalizeDurationParams(params)
    deepEqual(params, { minutes: 10 })
  })

  test('rejects values that are not whole numbers of 0 or more', () => {
    throws(() => normalizeDurationParams({ minutes: 'abc' }), /Invalid minutes/)
    throws(() => normalizeDurationParams({ seconds: '-5' }), /Invalid seconds/)
    throws(() => normalizeDurationParams({ hours: '1.5' }), /Invalid hours/)
    throws(() => normalizeDurationParams({ minutes: '$(internal:unknown)' }), /Invalid minutes/)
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
