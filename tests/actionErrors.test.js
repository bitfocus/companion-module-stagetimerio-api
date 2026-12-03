import { describe, test } from 'node:test'
import { deepEqual, equal } from 'node:assert/strict'
import { loadActions } from '../src/actions.js'
import { loadFeedbacks } from '../src/feedbacks.js'
import { loadPresets } from '../src/presets.js'
import { clearActionResults, drawWarningIcon, hasFailed, warningIconResult } from '../src/actionErrors.js'

function fakeInstance ({ fail = false } = {}) {
  const instance = {
    config: {},
    state: {},
    logs: [],
    variables: {},
    feedbackChecks: [],
    apiClient: {
      send: async () => {
        if (fail) throw new Error('ApiError: index: Not a valid timer index')
        return { message: 'ok' }
      },
    },
    log: (level, text) => instance.logs.push({ level, text }),
    setActionDefinitions: (d) => { instance.actions = d },
    setFeedbackDefinitions: (d) => { instance.feedbacks = d },
    setPresetDefinitions: (d) => { instance.presets = d },
    setVariableValues: (values) => Object.assign(instance.variables, values),
    checkFeedbacks: (...ids) => instance.feedbackChecks.push(...ids),
  }
  loadActions(instance)
  loadFeedbacks(instance)
  return instance
}

const press = (instance, controlId, actionId = 'start') =>
  instance.actions[actionId].callback({ actionId, controlId, options: {} })

describe('action errors: warning sign per button', () => {
  test('a failed action marks only that button, logs and sets lastActionError', async () => {
    const instance = fakeInstance({ fail: true })
    await press(instance, 'bank:1')
    equal(hasFailed(instance, 'bank:1'), true)
    equal(hasFailed(instance, 'bank:2'), false)
    equal(instance.variables.lastActionError, 'ApiError: index: Not a valid timer index')
    deepEqual(instance.logs.filter((l) => l.level === 'error').map((l) => l.text), ['start: ApiError: index: Not a valid timer index'])
    deepEqual(instance.feedbackChecks, ['actionFailed'])
  })

  test('a success on the same button clears it and empties lastActionError', async () => {
    const instance = fakeInstance({ fail: true })
    await press(instance, 'bank:1')
    instance.apiClient.send = async () => ({ message: 'ok' })
    await press(instance, 'bank:1')
    equal(hasFailed(instance, 'bank:1'), false)
    equal(instance.variables.lastActionError, '')
    deepEqual(instance.feedbackChecks, ['actionFailed', 'actionFailed'])
  })

  test('a success with nothing to clear does not recheck feedbacks', async () => {
    const instance = fakeInstance()
    await press(instance, 'bank:1')
    deepEqual(instance.feedbackChecks, [])
  })

  test('an invalid value fails like an API error', async () => {
    const instance = fakeInstance()
    await instance.actions.create_timer.callback({ actionId: 'create_timer', controlId: 'bank:3', options: { minutes: 'abc' } })
    equal(hasFailed(instance, 'bank:3'), true)
  })

  test('an action without a button (a trigger) only sets the variable', async () => {
    const instance = fakeInstance({ fail: true })
    await press(instance, undefined)
    equal(instance.variables.lastActionError, 'ApiError: index: Not a valid timer index')
    deepEqual(instance.feedbackChecks, [])
  })

  test('new connection settings clear all signs', async () => {
    const instance = fakeInstance({ fail: true })
    await press(instance, 'bank:1')
    clearActionResults(instance)
    equal(hasFailed(instance, 'bank:1'), false)
    equal(instance.variables.lastActionError, '')
  })

  test('the feedback draws the sign only on the failed button', async () => {
    const instance = fakeInstance({ fail: true })
    await press(instance, 'bank:1')
    const check = (controlId) => instance.feedbacks.actionFailed.callback({ controlId, options: {}, image: { width: 72, height: 72 } })
    deepEqual(check('bank:2'), {})
    const result = check('bank:1')
    deepEqual(result.imageBufferPosition, { x: 52, y: 16, width: 18, height: 16 })
    deepEqual(result.imageBufferEncoding, { pixelFormat: 'RGBA' })
    equal(result.imageBuffer.length, 18 * 16 * 4)
  })
})

describe('action errors: icon', () => {
  const pixel = (buf, width, x, y) => Array.from(buf.slice((y * width + x) * 4, (y * width + x) * 4 + 4))

  test('red triangle with a white mark on a transparent background', () => {
    const buf = drawWarningIcon(36, 32)
    deepEqual(pixel(buf, 36, 0, 0), [0, 0, 0, 0])
    deepEqual(pixel(buf, 36, 35, 0), [0, 0, 0, 0])
    deepEqual(pixel(buf, 36, 6, 29), [229, 57, 53, 255])
    deepEqual(pixel(buf, 36, 17, 16).slice(0, 3), [255, 255, 255])
  })

  test('scales with the button size', () => {
    deepEqual(warningIconResult({ width: 144, height: 144 }).imageBufferPosition, { x: 104, y: 32, width: 36, height: 32 })
    deepEqual(warningIconResult(undefined).imageBufferPosition, { x: 52, y: 16, width: 18, height: 16 })
  })
})

describe('action errors: presets', () => {
  test('every preset with an action ends with the warning sign feedback', () => {
    const instance = fakeInstance()
    loadPresets(instance)
    const presets = Object.values(instance.presets)
    let withAction = 0
    for (const preset of presets) {
      const hasAction = preset.steps.some((step) => step.down.length > 0)
      const last = preset.feedbacks.at(-1)
      equal(last?.feedbackId === 'actionFailed', hasAction, preset.name)
      if (hasAction) withAction++
    }
    equal(withAction > 0, true)
  })
})
