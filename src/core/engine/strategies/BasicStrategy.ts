import type { BoardFactory } from '../../contracts/BoardFactory'
import type { IBoard } from '../../contracts/IBoard'
import type { IGameRules } from '../../contracts/IGameRules'
import type { ISimulationStrategy } from '../../contracts/ISimulationStrategy'

/**
 * Algoritmo de referencia: recorre todas las celdas, cuenta los vecinos vivos
 * consultando el tablero y aplica las reglas.
 *
 * - Evolución simultánea: solo LEE el tablero recibido y ESCRIBE en uno nuevo.
 * - Bordes cerrados: las posiciones fuera del tablero cuentan como muertas.
 */
export class BasicStrategy implements ISimulationStrategy {
  // Fábrica para crear el tablero de la próxima generación.
  private readonly createBoard: BoardFactory

  constructor(createBoard: BoardFactory) {
    this.createBoard = createBoard
  }

  // Recorre cada celda, cuenta vecinos, aplica las reglas y marca las vivas.
  calculate(board: IBoard, rules: IGameRules): IBoard {
    const { width, height } = board
    const next = this.createBoard(width, height)

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const neighbors = BasicStrategy.countAliveNeighbors(board, x, y)
        if (rules.nextState(board.isAlive(x, y), neighbors)) {
          next.setCell(x, y, true)
        }
      }
    }
    return next
  }

  // Revisa las 8 posiciones alrededor, salteando la propia celda y las de afuera.
  private static countAliveNeighbors(board: IBoard, x: number, y: number): number {
    let count = 0
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue
        const nx = x + dx
        const ny = y + dy
        if (nx < 0 || ny < 0 || nx >= board.width || ny >= board.height) continue
        if (board.isAlive(nx, ny)) count++
      }
    }
    return count
  }
}
