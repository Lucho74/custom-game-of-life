import type { BoardFactory } from '../../contracts/BoardFactory'
import type { IBoard } from '../../contracts/IBoard'
import type { IGameRules } from '../../contracts/IGameRules'
import type { ISimulationStrategy } from '../../contracts/ISimulationStrategy'

/**
 * Mismo resultado que BasicStrategy, con menos trabajo por celda:
 *
 * 1. Copia el tablero UNA vez a un Uint8Array con un borde de 1 celda muerta
 *    alrededor: cada celda se consulta una sola vez (en vez de hasta 9) y
 *    contar vecinos no necesita chequear límites. El borde de ceros equivale
 *    a bordes cerrados, igual que en BasicStrategy.
 * 2. Evalúa las reglas una sola vez por combinación (estado, vecinos) en una
 *    tabla de 18 entradas, en vez de una vez por celda.
 * 3. Reutiliza el buffer entre generaciones si las dimensiones no cambian.
 *
 * Supone que rules.nextState es una función pura: depende solo de sus argumentos.
 */
export class OptimizedStrategy implements ISimulationStrategy {
  // Fábrica de tableros y buffer interno reutilizable.
  private readonly createBoard: BoardFactory
  private grid = new Uint8Array(0)

  constructor(createBoard: BoardFactory) {
    this.createBoard = createBoard
  }

  // Calcula la siguiente generación.
  calculate(board: IBoard, rules: IGameRules): IBoard {
    const { width, height } = board
    // stride = ancho de una fila del buffer, contando las 2 columnas de borde.
    const stride = width + 2
    const size = stride * (height + 2)

    // Un buffer nuevo viene en cero; el borde nunca se escribe, así que sigue en cero.
    if (this.grid.length !== size) this.grid = new Uint8Array(size)
    const grid = this.grid

    // Copia el tablero al buffer, dejando el borde libre.
    for (let y = 0; y < height; y++) {
      const row = (y + 1) * stride + 1
      for (let x = 0; x < width; x++) {
        grid[row + x] = board.isAlive(x, y) ? 1 : 0
      }
    }

    // Precalcula las reglas y crea el tablero de salida.
    const table = OptimizedStrategy.buildTable(rules)
    const next = this.createBoard(width, height)

    // Suma directamente las 8 posiciones vecinas y busca el resultado en la tabla.
    for (let y = 0; y < height; y++) {
      const row = (y + 1) * stride + 1
      for (let x = 0; x < width; x++) {
        const i = row + x
        const neighbors =
          grid[i - stride - 1] + grid[i - stride] + grid[i - stride + 1] +
          grid[i - 1] + grid[i + 1] +
          grid[i + stride - 1] + grid[i + stride] + grid[i + stride + 1]
        if (table[grid[i] * 9 + neighbors] === 1) next.setCell(x, y, true)
      }
    }
    return next
  }

  /** table[estado * 9 + vecinos] = 1 si la célula vive en la próxima generación. */
  private static buildTable(rules: IGameRules): Uint8Array {
    const table = new Uint8Array(18)
    for (let alive = 0; alive <= 1; alive++) {
      for (let neighbors = 0; neighbors <= 8; neighbors++) {
        table[alive * 9 + neighbors] = rules.nextState(alive === 1, neighbors) ? 1 : 0
      }
    }
    return table
  }
}
