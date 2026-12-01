import { actionIdType } from './actions.js'

/**
 * Hours, minutes and seconds of the Create/Update timer actions changed from
 * number fields to text fields (to allow variables). Stores the old numbers as text.
 *
 * @type {import('@companion-module/base').CompanionStaticUpgradeScript<any>}
 */
export function durationFieldsToText (_context, { actions }) {
  const durationActions = [actionIdType.create_timer, actionIdType.update_timer]
  const updatedActions = []

  for (const action of actions) {
    if (!durationActions.includes(action.actionId)) continue
    let changed = false
    for (const key of ['hours', 'minutes', 'seconds']) {
      if (typeof action.options[key] === 'number') {
        action.options[key] = String(action.options[key])
        changed = true
      }
    }
    if (changed) updatedActions.push(action)
  }

  return { updatedConfig: null, updatedActions, updatedFeedbacks: [] }
}

/** Upgrade scripts run in order and are tracked by index: only ever append */
export const upgradeScripts = [
  durationFieldsToText,
]
