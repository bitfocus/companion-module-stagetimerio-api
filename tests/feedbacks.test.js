import { describe, test } from 'node:test'
import { deepEqual } from 'node:assert/strict'

import { feedbackType, loadFeedbacks } from '../src/feedbacks.js'
import { createEmptyTimerState, initialState } from '../src/state.js'

/** Loads the feedback definitions into a stand-in instance */
function setup () {
  const instance = {
    state: structuredClone(initialState),
    definitions: /** @type {Record<string, any>} */ ({}),
    setFeedbackDefinitions (definitions) { this.definitions = definitions },
  }
  loadFeedbacks(/** @type {any} */ (instance))
  return instance
}

describe('feedbacks', () => {
  test('every feedback id is still defined', () => {
    const { definitions } = setup()
    deepEqual(Object.keys(definitions).sort(), Object.values(feedbackType).sort())
  })

  test('boolean feedbacks have a default style', () => {
    const { definitions } = setup()
    const missing = Object.entries(definitions).filter(([, def]) => def.type === 'boolean' && !def.defaultStyle).map(([id]) => id)
    deepEqual(missing, [])
  })

  test('Group color declares every property it returns', () => {
    const instance = setup()
    instance.state.current_timer = { ...createEmptyTimerState(), group: { _id: 'g1', title: 'Morning', color: '#7c3aed' } }
    const definition = instance.definitions[feedbackType.groupColor]

    const result = definition.callback({ options: { timer: 'current' } })

    deepEqual(result, { bgcolor: 0x7c3aed, color: 0xffffff })
    deepEqual(Object.keys(result).filter((key) => !definition.affectedProperties.includes(key)), [])
  })

  test('Group color makes no change outside a group', () => {
    const instance = setup()
    deepEqual(instance.definitions[feedbackType.groupColor].callback({ options: { timer: 'next' } }), {})
  })
})
