import type { IBoard } from './IBoard'
import type { IGameRules } from './IGameRules'
export interface ISimulationStrategy {
  calculate(board: IBoard, rules: IGameRules): IBoard
}
