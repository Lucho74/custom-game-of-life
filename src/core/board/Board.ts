// Implementación del tablero sobre un arreglo plano de bytes (1 = viva, 0 = muerta).
import type { IBoard } from '../contracts/IBoard.ts'

export class Board implements IBoard {
  // Campos privados: dimensiones y células. La celda (x, y) está en y * ancho + x.
  readonly #width: number
  readonly #height: number
  readonly #cells: Uint8Array

  // Valida las dimensiones y crea el tablero con todas las células muertas.
  constructor(width: number, height: number) {
    if (!Number.isSafeInteger(width) || width <= 0 ||
        !Number.isSafeInteger(height) || height <= 0 ||
        !Number.isSafeInteger(width * height)) {
      throw new RangeError('Las dimensiones deben ser enteros positivos y su producto debe ser seguro.')
    }

    this.#width = width
    this.#height = height
    this.#cells = new Uint8Array(width * height)
  }

  // Getters de solo lectura para ancho y alto.
  get width(): number {
    return this.#width
  }

  get height(): number {
    return this.#height
  }

  // Devuelve si la célula está viva. Fuera del tablero cuenta como muerta.
  isAlive(x: number, y: number): boolean {
    this.validateCoordinates(x, y)

    if (!this.isInside(x, y)) {
      return false
    }

    return this.#cells[y * this.#width + x] === 1
  }

  // Cambia el estado de una célula. A diferencia de isAlive, fuera del tablero es un error.
  setCell(x: number, y: number, alive: boolean): void {
    this.validateCoordinates(x, y)

    if (!this.isInside(x, y)) {
      throw new RangeError('La célula está fuera del tablero.')
    }

    this.#cells[y * this.#width + x] = alive ? 1 : 0
  }

  // Mata todas las células.
  clear(): void {
    this.#cells.fill(0)
  }

  // Indica si las coordenadas caen dentro del tablero.
  private isInside(x: number, y: number): boolean {
    return x >= 0 && x < this.#width && y >= 0 && y < this.#height
  }

  // Rechaza coordenadas que no sean enteros.
  private validateCoordinates(x: number, y: number): void {
    if (!Number.isSafeInteger(x) || !Number.isSafeInteger(y)) {
      throw new RangeError('Las coordenadas deben ser enteros seguros.')
    }
  }
}
