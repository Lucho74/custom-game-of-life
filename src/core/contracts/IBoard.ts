export interface IBoard {
  readonly width: number
  readonly height: number
  isAlive(x: number, y: number): boolean
  setCell(x: number, y: number, alive: boolean): void
  clear(): void
}
