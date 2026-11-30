import { test } from 'node:test'
import { equal } from 'node:assert/strict'

import ModuleInstance, { UpgradeScripts } from '../src/index.js'

test('the entrypoint default-exports the module class and exports the upgrade scripts (API v2)', () => {
  equal(typeof ModuleInstance, 'function')
  equal(ModuleInstance.name, 'ModuleInstance')
  equal(Array.isArray(UpgradeScripts), true)
})
