import type { ISimulationObserver } from './ISimulationObserver'
import type { SimulationState } from '../controller/SimulationState'
import type { IGameRules } from './IGameRules'

export interface ISimulationController {
  start(): void
  pause(): void
  reset(): void
  resize(width: number, height: number): void
  setRules(rules: IGameRules): void
  step(): void
  setSpeed(intervalMs: number): void
  toggleCell(x: number, y: number): void
  getState(): SimulationState
  subscribe(observer: ISimulationObserver): () => void
}
