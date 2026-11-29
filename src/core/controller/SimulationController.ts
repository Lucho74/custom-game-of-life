import type { IBoard } from '../contracts/IBoard'
import type { ISimulationController } from '../contracts/ISimulationController'
import type { ISimulationEngine } from '../contracts/ISimulationEngine'
import type { ISimulationObserver } from '../contracts/ISimulationObserver'
import type { SimulationState } from './SimulationState'
import type { BoardFactory } from '../contracts/BoardFactory'
import type { IGameRules } from '../contracts/IGameRules'
import type { ISimulationStrategy } from '../contracts/ISimulationStrategy'

export const DEFAULT_INTERVAL_MS = 100
export const MIN_INTERVAL_MS = 16

export class SimulationController implements ISimulationController {
  private readonly engine: ISimulationEngine
  private readonly observers = new Set<ISimulationObserver>()
  private board: IBoard
  private generation = 0
  private intervalMs: number
  private timerId: ReturnType<typeof setInterval> | null = null
  private readonly createBoard: BoardFactory

  constructor(engine: ISimulationEngine, initialBoard: IBoard, intervalMs = DEFAULT_INTERVAL_MS, createBoard?: BoardFactory) {
    this.engine = engine
    this.board = initialBoard
    this.intervalMs = SimulationController.validateInterval(intervalMs)
    this.createBoard = createBoard ?? (() => { throw new Error('No se configuró una fábrica de tableros.') })
  }

  start(): void {
    if (this.timerId !== null) return 
    this.timerId = setInterval(() => this.advance(), this.intervalMs)
    this.notify()
  }

  pause(): void {
    if (this.timerId === null) return
    this.stopTimer()
    this.notify()
  }

  step(): void {
    if (this.timerId !== null) return 
    this.advance()
  }

  reset(): void {
    this.stopTimer()
    this.board.clear()
    this.generation = 0
    this.notify()
  }

  resize(width: number, height: number): void {
    this.stopTimer()
    this.board = this.createBoard(width, height)
    this.generation = 0
    this.notify()
  }

  setRules(rules: IGameRules): void {
    this.engine.setRules(rules)
    this.notify()
  }

  setStrategy(strategy: ISimulationStrategy): void {
    this.engine.setStrategy(strategy)
    this.notify()
  }

  setSpeed(intervalMs: number): void {
    this.intervalMs = SimulationController.validateInterval(intervalMs)
    if (this.timerId !== null) {
      this.stopTimer()
      this.timerId = setInterval(() => this.advance(), this.intervalMs)
    }
    this.notify()
  }

  toggleCell(x: number, y: number): void {
    this.board.setCell(x, y, !this.board.isAlive(x, y))
    this.notify()
  }

  getState(): SimulationState {
    return {
      board: this.board,
      generation: this.generation,
      isRunning: this.timerId !== null,
      intervalMs: this.intervalMs,
    }
  }

  subscribe(observer: ISimulationObserver): () => void {
    this.observers.add(observer)
    observer.onStateChange(this.getState()) 
    return () => this.observers.delete(observer)
  }


  private advance(): void {
    this.board = this.engine.nextGeneration(this.board)
    this.generation++
    this.notify()
  }

  private stopTimer(): void {
    if (this.timerId !== null) {
      clearInterval(this.timerId)
      this.timerId = null
    }
  }

  private notify(): void {
    const state = this.getState()
    for (const observer of this.observers) {
      try {
        observer.onStateChange(state)
      } catch (error) {
        console.error('Error en un observador de la simulación:', error)
      }
    }
  }

  private static validateInterval(ms: number): number {
    if (!Number.isFinite(ms) || ms <= 0) {
      throw new RangeError(`Intervalo inválido: ${ms}`)
    }
    return Math.max(ms, MIN_INTERVAL_MS)
  }
}
