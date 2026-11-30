import { describe, test } from 'node:test'
import { deepEqual, equal } from 'node:assert/strict'

import { loadVariables, variableType } from '../src/variables.js'

/** Loads the variable definitions into a stand-in instance */
function setup (fieldSlugs = []) {
  const instance = {
    fieldSlugs: new Set(fieldSlugs),
    calls: /** @type {any[]} */ ([]),
    setVariableDefinitions (definitions) { this.calls.push(definitions) },
  }
  loadVariables(/** @type {any} */ (instance))
  return instance.calls
}

describe('variables', () => {
  test('are defined in the v2 object form, with a name for each id', () => {
    const [definitions] = setup()
    equal(Array.isArray(definitions), false)
    deepEqual(Object.keys(definitions).sort(), Object.values(variableType).sort())
    deepEqual(Object.values(definitions).filter((definition) => typeof definition.name !== 'string' || !definition.name), [])
  })

  test('add a current and a next variable for each field slug', () => {
    const [definitions] = setup(['vt_image'])
    deepEqual(definitions['currentTimerField.vt_image'], { name: 'Current timer field: vt_image' })
    deepEqual(definitions['nextTimerField.vt_image'], { name: 'Next timer field: vt_image' })
  })
})
