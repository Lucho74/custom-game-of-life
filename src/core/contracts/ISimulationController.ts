import type { ISimulationObserver } from './ISimulationObserver'
import type { SimulationState } from '../controller/SimulationState'
import type { IGameRules } from './IGameRules'
import type { ISimulationStrategy } from './ISimulationStrategy'

// Contrato del controlador: todo lo que la interfaz gráfica puede pedirle a la simulación.
export interface ISimulationController {
  // Control de la ejecución y del tablero.
  start(): void
  pause(): void
  reset(): void
  resize(width: number, height: number): void
  // Cambio de reglas y de algoritmo.
  setRules(rules: IGameRules): void
  setStrategy(strategy: ISimulationStrategy): void
  // Avanzar una generación, velocidad y edición de células.
  step(): void
  setSpeed(intervalMs: number): void
  toggleCell(x: number, y: number): void
  // Consultar el estado y suscribirse a cambios (devuelve la función para desuscribirse).
  getState(): SimulationState
  subscribe(observer: ISimulationObserver): () => void
}
