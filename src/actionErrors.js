import { variableType } from './variables.js'

/** Feedback id of the warning sign on buttons whose last action failed */
export const actionFailedFeedbackId = 'actionFailed'

/** @type {WeakMap<object, Map<string, string>>} failed control ids and their error, per instance */
const failedControls = new WeakMap()

/**
 * @param {object} instance
 * @returns {Map<string, string>}
 */
function failuresOf (instance) {
  let map = failedControls.get(instance)
  if (!map) failedControls.set(instance, map = new Map())
  return map
}

/**
 * Records the result of an action on a button. A failure shows the warning sign on that
 * button and sets `lastActionError`; a success clears both.
 *
 * @param {object} instance
 * @param {string | undefined} controlId - the button, missing for triggers without one
 * @param {Error | null} error
 * @returns {void}
 */
export function recordActionResult (instance, controlId, error) {
  const failures = failuresOf(instance)
  const changed = controlId
    ? (error ? failures.get(controlId) !== error.message : failures.has(controlId))
    : false
  if (controlId) {
    if (error) failures.set(controlId, error.message)
    else failures.delete(controlId)
  }
  instance.setVariableValues({ [variableType.lastActionError]: error ? error.message : '' })
  if (changed) instance.checkFeedbacks(actionFailedFeedbackId)
}

/**
 * Clears all warning signs and empties `lastActionError`, for example after the connection
 * settings change. Also gives the variable its first value, so it never shows as undefined.
 *
 * @param {object} instance
 * @returns {void}
 */
export function clearActionResults (instance) {
  instance.setVariableValues({ [variableType.lastActionError]: '' })
  const failures = failuresOf(instance)
  if (failures.size === 0) return
  failures.clear()
  instance.checkFeedbacks(actionFailedFeedbackId)
}

/**
 * @param {object} instance
 * @param {string} controlId
 * @returns {boolean}
 */
export function hasFailed (instance, controlId) {
  return failuresOf(instance).has(controlId)
}

const RED = [229, 57, 53]
const WHITE = [255, 255, 255]

/** @type {Map<string, Uint8Array>} */
const iconCache = new Map()

/**
 * Draws a red warning triangle with a white `!` as raw RGBA pixels, with smooth edges.
 *
 * @param {number} width
 * @param {number} height
 * @returns {Uint8Array}
 */
export function drawWarningIcon (width, height) {
  const key = `${width}x${height}`
  const cached = iconCache.get(key)
  if (cached) return cached

  const samples = 4
  const buf = new Uint8Array(width * height * 4)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let inTriangle = 0
      let inMark = 0
      for (let sy = 0; sy < samples; sy++) {
        for (let sx = 0; sx < samples; sx++) {
          const u = (x + (sx + 0.5) / samples) / width
          const v = (y + (sy + 0.5) / samples) / height
          if (v < 0.02 || v > 0.98 || Math.abs(u - 0.5) > (v - 0.02) / 0.96 * 0.48) continue
          inTriangle++
          const inBar = v >= 0.34 && v <= 0.68
          const inDot = v >= 0.76 && v <= 0.88
          if (Math.abs(u - 0.5) <= 0.065 && (inBar || inDot)) inMark++
        }
      }
      if (inTriangle === 0) continue
      const mix = inMark / inTriangle
      const i = (y * width + x) * 4
      for (let c = 0; c < 3; c++) buf[i + c] = Math.round(RED[c] + (WHITE[c] - RED[c]) * mix)
      buf[i + 3] = Math.round(255 * inTriangle / (samples * samples))
    }
  }
  iconCache.set(key, buf)
  return buf
}

/**
 * Feedback result that draws the warning sign in the top-right corner, below the top bar.
 * Sized for a 72px button and scaled for larger ones.
 *
 * @param {{ width: number, height: number } | undefined} image
 * @returns {import('@companion-module/base').CompanionAdvancedFeedbackResult}
 */
export function warningIconResult (image) {
  const buttonWidth = image?.width || 72
  const scale = buttonWidth / 72
  const width = Math.round(18 * scale)
  const height = Math.round(16 * scale)
  return {
    imageBuffer: drawWarningIcon(width, height),
    imageBufferEncoding: { pixelFormat: 'RGBA' },
    imageBufferPosition: {
      x: buttonWidth - width - Math.round(2 * scale),
      y: Math.round(16 * scale),
      width,
      height,
    },
  }
}
