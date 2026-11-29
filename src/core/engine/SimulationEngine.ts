import type { IBoard } from '../contracts/IBoard'
import type { IGameRules } from '../contracts/IGameRules'
import type { ISimulationEngine } from '../contracts/ISimulationEngine'
import type { ISimulationStrategy } from '../contracts/ISimulationStrategy'

/**
 * Contexto del patrón Strategy: calcula la siguiente generación delegando el
 * algoritmo en una ISimulationStrategy intercambiable. No sabe qué estrategia
 * concreta usa, ni gestiona tiempos ni gráficos.
 */
export class SimulationEngine implements ISimulationEngine {
  private strategy: ISimulationStrategy
  private rules: IGameRules

  constructor(strategy: ISimulationStrategy, rules: IGameRules) {
    this.strategy = strategy
    this.rules = rules
  }

  nextGeneration(board: IBoard): IBoard {
    const next = this.strategy.calculate(board, this.rules)
    if (next === board) {
      // Evolución simultánea: la estrategia no puede modificar el tablero recibido.
      throw new Error('La estrategia debe devolver un tablero nuevo, no el recibido')
    }
    return next
  }

  setStrategy(strategy: ISimulationStrategy): void {
    this.strategy = strategy
  }

  setRules(rules: IGameRules): void {
    this.rules = rules
  }
}
