// Contrato de las reglas: dado el estado actual de una célula y sus vecinos
// vivos, devuelve si vive en la próxima generación.
export interface IGameRules {
  nextState(isAlive: boolean, aliveNeighbors: number): boolean
}
