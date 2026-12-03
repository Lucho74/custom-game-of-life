import type { IBoard } from './IBoard'
import type { IGameRules } from './IGameRules'
// Patrón Strategy: cada algoritmo recibe un tablero y las reglas,
// y devuelve el tablero de la generación siguiente.
export interface ISimulationStrategy {
  calculate(board: IBoard, rules: IGameRules): IBoard
}
