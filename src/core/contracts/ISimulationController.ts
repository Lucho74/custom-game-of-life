import type { ISimulationObserver } from './ISimulationObserver'
import type { SimulationState } from '../controller/SimulationState'

export interface ISimulationController {
  start(): void
  pause(): void
  reset(): void
  step(): void
  setSpeed(intervalMs: number): void
  toggleCell(x: number, y: number): void
  getState(): SimulationState
  subscribe(observer: ISimulationObserver): () => void
}
