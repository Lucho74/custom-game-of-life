import type { SimulationState } from '../controller/SimulationState'

export interface ISimulationObserver {
  onStateChange(state: SimulationState): void
}