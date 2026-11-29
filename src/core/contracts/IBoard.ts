export type BoundaryMode = 'finite' | 'toroidal'

export interface IBoard {
  readonly width: number
  readonly height: number
  readonly boundaryMode: BoundaryMode
  isAlive(x: number, y: number): boolean
  setCell(x: number, y: number, alive: boolean): void
  clear(): void
}
