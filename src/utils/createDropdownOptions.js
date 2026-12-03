/**
 * Id of the `(Default)` choice. Never sent to the API: leaving the param out lets the API
 * pick its default. Stays `0` because existing buttons store it.
 */
export const DEFAULT_CHOICE_ID = 0

/**
 * Converts an enum object to an array of objects for creating Companion action dropdowns.
 *
 * @param {Object.<string, string>} enumObj
 * @returns {CompanionDropdownOptions}
 */
export function createDropdownOptions (enumObj) {
  const optionsList = Object.entries(enumObj).map(([key, val]) => ({ id: key, label: val }))

  return [
    { id: DEFAULT_CHOICE_ID, label: '(Default)' },
    ...optionsList,
  ]
}
