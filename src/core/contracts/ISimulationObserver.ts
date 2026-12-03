import type { SimulationState } from '../controller/SimulationState'

// Patrón Observer: quien quiera enterarse de los cambios implementa este método.
export interface ISimulationObserver {
  onStateChange(state: SimulationState): void
}