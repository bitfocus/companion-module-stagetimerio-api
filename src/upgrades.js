import { actionIdType, durationOptionIds } from './actions.js'

const durationActionIds = new Set([actionIdType.create_timer, actionIdType.update_timer])

/**
 * Hours, minutes and seconds of the Create/Update timer actions changed from
 * number fields to text fields (to allow variables). Stores the old numbers as text.
 *
 * @type {import('@companion-module/base').CompanionStaticUpgradeScript<any>}
 */
export function durationFieldsToText (_context, { actions }) {
  const updatedActions = []

  for (const action of actions) {
    if (!durationActionIds.has(action.actionId)) continue
    const numberKeys = durationOptionIds.filter((key) => typeof action.options[key] === 'number')
    if (numberKeys.length === 0) continue
    for (const key of numberKeys) action.options[key] = String(action.options[key])
    updatedActions.push(action)
  }

  return { updatedConfig: null, updatedActions, updatedFeedbacks: [] }
}

/** Upgrade scripts run in order and are tracked by index: only ever append */
export const UpgradeScripts = [
  durationFieldsToText,
]
