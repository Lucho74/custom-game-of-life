import type { IBoard } from './IBoard'
import type { IGameRules } from './IGameRules'
import type { ISimulationStrategy } from './ISimulationStrategy'
// Contrato del motor: calcula la siguiente generación y permite cambiar
// el algoritmo y las reglas.
export interface ISimulationEngine {
  nextGeneration(board: IBoard): IBoard
  setStrategy(strategy: ISimulationStrategy): void
  setRules(rules: IGameRules): void
}
