import type { BoardFactory } from '../core/contracts/BoardFactory'
import type { IBoard } from '../core/contracts/IBoard'
import type { IGameRules } from '../core/contracts/IGameRules'

/**
 * Doble de prueba de IBoard. Existe solo para probar el motor sin depender del
 * Board real (integrante 1). Cuando exista, estos tests pueden usar el real.
 */
export class ArrayBoard implements IBoard {
  readonly width: number
  readonly height: number
  private readonly cells: Uint8Array

  constructor(width: number, height: number) {
    this.width = width
    this.height = height
    this.cells = new Uint8Array(width * height)
  }

  isAlive(x: number, y: number): boolean {
    return this.cells[y * this.width + x] === 1
  }

  setCell(x: number, y: number, alive: boolean): void {
    this.cells[y * this.width + x] = alive ? 1 : 0
  }

  clear(): void {
    this.cells.fill(0)
  }
}

export const createArrayBoard: BoardFactory = (width, height) => new ArrayBoard(width, height)

/** Reglas de Conway: B3/S23. */
export const conwayRules: IGameRules = {
  nextState: (isAlive, neighbors) => (isAlive ? neighbors === 2 || neighbors === 3 : neighbors === 3),
}

/** HighLife: B36/S23. Sirve para probar que las estrategias respetan reglas configurables. */
export const highLifeRules: IGameRules = {
  nextState: (isAlive, neighbors) =>
    isAlive ? neighbors === 2 || neighbors === 3 : neighbors === 3 || neighbors === 6,
}

/** Arma un tablero desde un dibujo: '#' = viva, cualquier otro carácter = muerta. */
export function boardFromPattern(rows: string[]): IBoard {
  const board = new ArrayBoard(rows[0].length, rows.length)
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) board.setCell(x, y, row[x] === '#')
  })
  return board
}

/** Inverso de boardFromPattern, para comparar tableros en los tests. */
export function patternOf(board: IBoard): string[] {
  const rows: string[] = []
  for (let y = 0; y < board.height; y++) {
    let row = ''
    for (let x = 0; x < board.width; x++) row += board.isAlive(x, y) ? '#' : '.'
    rows.push(row)
  }
  return rows
}

/** Tablero aleatorio reproducible (mulberry32), para comparar estrategias. */
export function randomBoard(width: number, height: number, seed: number, density = 0.3): IBoard {
  let a = seed
  const random = () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const board = new ArrayBoard(width, height)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) board.setCell(x, y, random() < density)
  }
  return board
}
