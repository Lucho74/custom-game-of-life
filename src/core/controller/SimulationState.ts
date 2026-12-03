import type { IBoard } from '../contracts/IBoard'

// Lo que reciben los observadores: tablero, generación, si está corriendo y velocidad.
export interface SimulationState {
  readonly board: IBoard
  readonly generation: number
  readonly isRunning: boolean
  readonly intervalMs: number
}