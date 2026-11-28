import type { IGameRules } from '../contracts/IGameRules.ts'

export interface GameRulesOptions {
  readonly birth?: readonly number[]
  readonly survival?: readonly number[]
}

export class GameRules implements IGameRules {
  readonly #birth: ReadonlySet<number>
  readonly #survival: ReadonlySet<number>

  constructor({ birth = [3], survival = [2, 3] }: GameRulesOptions = {}) {
    for (const neighbors of [...birth, ...survival]) {
      this.validateNeighbors(neighbors)
    }

    this.#birth = new Set(birth)
    this.#survival = new Set(survival)
  }

  nextState(isAlive: boolean, aliveNeighbors: number): boolean {
    this.validateNeighbors(aliveNeighbors)

    return (isAlive ? this.#survival : this.#birth).has(aliveNeighbors)
  }

  private validateNeighbors(neighbors: number): void {
    if (!Number.isInteger(neighbors) || neighbors < 0 || neighbors > 8) {
      throw new RangeError('La cantidad de vecinos debe ser un entero entre 0 y 8.')
    }
  }
}
