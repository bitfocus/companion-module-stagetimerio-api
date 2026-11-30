import { describe, test } from 'node:test'
import { deepEqual, equal } from 'node:assert/strict'

import { loadActions } from '../src/actions.js'
import { loadFeedbacks } from '../src/feedbacks.js'
import { loadPresets } from '../src/presets.js'
import { initialState } from '../src/state.js'

/** Loads actions, feedbacks and presets into a stand-in instance, capturing what each setter got */
function setup () {
  const instance = {
    state: structuredClone(initialState),
    log () {},
    actions: /** @type {Record<string, any>} */ ({}),
    feedbacks: /** @type {Record<string, any>} */ ({}),
    presetCalls: /** @type {any[][]} */ ([]),
    setActionDefinitions (definitions) { this.actions = definitions },
    setFeedbackDefinitions (definitions) { this.feedbacks = definitions },
    setPresetDefinitions (...args) { this.presetCalls.push(args) },
  }
  loadActions(/** @type {any} */ (instance))
  loadFeedbacks(/** @type {any} */ (instance))
  loadPresets(/** @type {any} */ (instance))
  const [[structure, presets]] = instance.presetCalls
  return { ...instance, structure, presets }
}

describe('presets', () => {
  test('are set with the v2 (structure, presets) signature', () => {
    const { presetCalls } = setup()
    equal(presetCalls.length, 1)
    equal(presetCalls[0].length, 2)
  })

  test('keep the v1 categories as sections, in order', () => {
    const { structure } = setup()
    deepEqual(structure.map((section) => [section.id, section.name]), [
      ['transport', 'Transport'],
      ['viewer', 'Viewer'],
      ['timer', 'Timer'],
      ['message', 'Message'],
    ])
  })

  test('every preset is listed in exactly one section, and every listed preset exists', () => {
    const { structure, presets } = setup()
    const listed = structure.flatMap((section) => section.definitions)
    deepEqual([...listed].sort(), Object.keys(presets).sort())
    equal(new Set(listed).size, listed.length)
  })

  test('are simple presets without a category', () => {
    const { presets } = setup()
    const bad = Object.entries(presets).filter(([, p]) => p.type !== 'simple' || 'category' in p).map(([id]) => id)
    deepEqual(bad, [])
  })

  // Companion 5 rejects a v2 action whose number or dropdown value is missing,
  // while a missing text field becomes '' and a missing checkbox becomes false.
  test('set every number and dropdown option of their actions', () => {
    const { presets, actions } = setup()
    const missing = []
    for (const [id, preset] of Object.entries(presets)) {
      for (const step of preset.steps) {
        for (const action of [...step.down, ...step.up]) {
          const definition = actions[action.actionId]
          if (!definition) { missing.push(`${id}: unknown action ${action.actionId}`); continue }
          for (const field of definition.options) {
            if ((field.type === 'number' || field.type === 'dropdown') && action.options[field.id] === undefined) {
              missing.push(`${id}: ${action.actionId}.${field.id}`)
            }
          }
        }
      }
    }
    deepEqual(missing, [])
  })

  test('feedbacks exist; boolean ones have a style, advanced ones none', () => {
    const { presets, feedbacks } = setup()
    const bad = []
    for (const [id, preset] of Object.entries(presets)) {
      for (const entry of preset.feedbacks) {
        const definition = feedbacks[entry.feedbackId]
        if (!definition) bad.push(`${id}: unknown feedback ${entry.feedbackId}`)
        else if (definition.type === 'boolean' && !entry.style) bad.push(`${id}: ${entry.feedbackId} has no style`)
        else if (definition.type === 'advanced' && entry.style) bad.push(`${id}: ${entry.feedbackId} has a style`)
      }
    }
    deepEqual(bad, [])
  })
})
