import type { IBoard } from './IBoard'
export interface ISimulationEngine {
  nextGeneration(board: IBoard): IBoard
}
