import type { IBoard } from '../contracts/IBoard'

export interface SimulationState {
  readonly board: IBoard
  readonly generation: number
  readonly isRunning: boolean
  readonly intervalMs: number
}