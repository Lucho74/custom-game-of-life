export interface IGameRules {
  nextState(isAlive: boolean, aliveNeighbors: number): boolean
}
