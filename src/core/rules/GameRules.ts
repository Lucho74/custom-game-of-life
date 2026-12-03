import type { IGameRules } from '../contracts/IGameRules.ts'

// Opciones configurables: con cuántos vecinos nace y con cuántos sobrevive una célula.
export interface GameRulesOptions {
  readonly birth?: readonly number[]
  readonly survival?: readonly number[]
}

// Reglas del juego. Por defecto son las de Conway: nace con 3, sobrevive con 2 o 3.
export class GameRules implements IGameRules {
  // Se guardan como Set para consultar rápido.
  readonly #birth: ReadonlySet<number>
  readonly #survival: ReadonlySet<number>

  // Valida todos los valores y arma los conjuntos.
  constructor({ birth = [3], survival = [2, 3] }: GameRulesOptions = {}) {
    for (const neighbors of [...birth, ...survival]) {
      this.validateNeighbors(neighbors)
    }

    this.#birth = new Set(birth)
    this.#survival = new Set(survival)
  }

  // Si está viva mira la lista de supervivencia; si está muerta, la de nacimiento.
  nextState(isAlive: boolean, aliveNeighbors: number): boolean {
    this.validateNeighbors(aliveNeighbors)

    return (isAlive ? this.#survival : this.#birth).has(aliveNeighbors)
  }

  // Una célula tiene entre 0 y 8 vecinos.
  private validateNeighbors(neighbors: number): void {
    if (!Number.isInteger(neighbors) || neighbors < 0 || neighbors > 8) {
      throw new RangeError('La cantidad de vecinos debe ser un entero entre 0 y 8.')
    }
  }
}
