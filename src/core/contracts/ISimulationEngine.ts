import type { IBoard } from './IBoard'
import type { IGameRules } from './IGameRules'
import type { ISimulationStrategy } from './ISimulationStrategy'
export interface ISimulationEngine {
  nextGeneration(board: IBoard): IBoard
  setStrategy(strategy: ISimulationStrategy): void
  setRules(rules: IGameRules): void
}
