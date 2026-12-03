import { actionIdType } from './actions.js'

const timerActionIds = new Set([actionIdType.create_timer, actionIdType.update_timer])

/**
 * Makes an upgrade script that stores number options of the Create/Update timer
 * actions as text, after those fields changed from number fields to text fields
 * (to allow variables). Text values are left alone, so it is safe to run twice.
 *
 * Each script keeps its own fixed list of keys: a released script must never change.
 *
 * @param {string[]} keys - option ids to convert
 * @returns {import('@companion-module/base').CompanionStaticUpgradeScript<any>}
 */
function numberOptionsToText (keys) {
  return (_context, { actions }) => {
    const updatedActions = []

    for (const action of actions) {
      if (!timerActionIds.has(action.actionId)) continue
      const numberKeys = keys.filter((key) => typeof action.options[key] === 'number')
      if (numberKeys.length === 0) continue
      for (const key of numberKeys) action.options[key] = String(action.options[key])
      updatedActions.push(action)
    }

    return { updatedConfig: null, updatedActions, updatedFeedbacks: [] }
  }
}

/** v2.9.0: hours, minutes and seconds accept variables */
export const durationFieldsToText = numberOptionsToText(['hours', 'minutes', 'seconds'])

/** v2.9.0: wrap up yellow and red accept variables */
export const wrapUpFieldsToText = numberOptionsToText(['wrap_up_yellow', 'wrap_up_red'])

/** Upgrade scripts run in order and are tracked by index: only ever append */
export const UpgradeScripts = [
  durationFieldsToText,
  wrapUpFieldsToText,
]
