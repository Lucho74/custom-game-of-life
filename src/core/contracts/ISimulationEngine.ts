import type { IBoard } from './IBoard'
import type { IGameRules } from './IGameRules'
export interface ISimulationEngine {
  nextGeneration(board: IBoard): IBoard
  setRules(rules: IGameRules): void
}
