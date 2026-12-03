import { InstanceBase, runEntrypoint, InstanceStatus } from '@companion-module/base'
import { UpgradeScripts } from './upgrades.js'
import { initialConfig, validateConfig, configFields } from './config.js'
import { initialState, updateConnectionState, updateMessageState, startClock, stopClock } from './state.js'
import { ApiClient } from './api.js'
import { socketStart, socketStop } from './socket.js'
import { loadActions } from './actions.js'
import { loadFeedbacks } from './feedbacks.js'
import { loadVariables } from './variables.js'
import { loadPresets } from './presets.js'
import { clearActionResults } from './actionErrors.js'

/**
 * @extends {InstanceBase<StagetimerConfig>}
 */
export class ModuleInstance extends InstanceBase {

  config = initialConfig
  state = initialState

  /** @type {ApiClient | null} */
  apiClient = null

  /** @type {Set<string>} Field variables only grow, so an action that uses one survives a timer without it */
  fieldSlugs = new Set()

  /**
   * @param {StagetimerConfig} config
   * @returns {Promise<void>}
   */
  async init (config) {
    await this.configure(config)
  }

  /**
   * @param {StagetimerConfig} config
   * @returns {Promise<void>}
   */
  async configUpdated (config) {
    await this.configure(config)
  }

  /**
   * @param {StagetimerConfig} config
   * @returns {Promise<void>}
   */
  async configure (config) {
    try {
      validateConfig(config)
    } catch (error) {
      this.updateStatus(InstanceStatus.BadConfig)
      if(error instanceof Error) {
        this.log('error', error.message)
      }
    }

    this.config = config
    this.apiClient = new ApiClient(config)

    try {
      socketStart(this)
      loadActions(this)
      loadFeedbacks(this)
      loadVariables(this)
      loadPresets(this)
      // New settings start clean: no warning signs, empty `lastActionError`
      clearActionResults(this)

      updateConnectionState.call(this, this.state.connection.isConnected)
      // The API only emits a `message` event when a message is active, so seed
      // the message variables to keep them from showing up as undefined.
      updateMessageState.call(this)
      startClock.call(this)
    } catch (error) {
      if(error instanceof Error) {
        throw new Error(`Failed to start. Error: ${error.message}`)
      }
    }
  }

  getConfigFields () {
    return configFields
  }

  async destroy () {
    socketStop()
    stopClock()
  }
}

runEntrypoint(ModuleInstance, UpgradeScripts)
