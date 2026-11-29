import type { BoundaryMode, IBoard } from '../contracts/IBoard.ts'

export class Board implements IBoard {
  readonly #width: number
  readonly #height: number
  readonly #boundaryMode: BoundaryMode
  readonly #cells: Uint8Array

  constructor(width: number, height: number, boundaryMode: BoundaryMode = 'finite') {
    if (!Number.isSafeInteger(width) || width <= 0 ||
        !Number.isSafeInteger(height) || height <= 0 ||
        !Number.isSafeInteger(width * height)) {
      throw new RangeError('Las dimensiones deben ser enteros positivos y su producto debe ser seguro.')
    }

    if (boundaryMode !== 'finite' && boundaryMode !== 'toroidal') {
      throw new RangeError('El borde debe ser finite o toroidal.')
    }

    this.#width = width
    this.#height = height
    this.#boundaryMode = boundaryMode
    this.#cells = new Uint8Array(width * height)
  }

  get width(): number {
    return this.#width
  }

  get height(): number {
    return this.#height
  }

  get boundaryMode(): BoundaryMode {
    return this.#boundaryMode
  }

  isAlive(x: number, y: number): boolean {
    this.validateCoordinates(x, y)

    if (this.#boundaryMode === 'toroidal') {
      x = ((x % this.#width) + this.#width) % this.#width
      y = ((y % this.#height) + this.#height) % this.#height
    } else if (!this.isInside(x, y)) {
      return false
    }

    return this.#cells[y * this.#width + x] === 1
  }

  setCell(x: number, y: number, alive: boolean): void {
    this.validateCoordinates(x, y)

    if (!this.isInside(x, y)) {
      throw new RangeError('La célula está fuera del tablero.')
    }

    this.#cells[y * this.#width + x] = alive ? 1 : 0
  }

  clear(): void {
    this.#cells.fill(0)
  }

  private isInside(x: number, y: number): boolean {
    return x >= 0 && x < this.#width && y >= 0 && y < this.#height
  }

  private validateCoordinates(x: number, y: number): void {
    if (!Number.isSafeInteger(x) || !Number.isSafeInteger(y)) {
      throw new RangeError('Las coordenadas deben ser enteros seguros.')
    }
  }
}
