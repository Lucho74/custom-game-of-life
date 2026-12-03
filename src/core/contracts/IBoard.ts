// Contrato del tablero: lo que cualquier tablero tiene que saber hacer.
// El resto del código depende de esta interfaz y no de la clase Board.
export interface IBoard {
  // Dimensiones (solo lectura).
  readonly width: number
  readonly height: number
  // Consultar una célula, cambiarla y matar todas.
  isAlive(x: number, y: number): boolean
  setCell(x: number, y: number, alive: boolean): void
  clear(): void
}
