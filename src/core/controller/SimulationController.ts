import type { IBoard } from '../contracts/IBoard'
import type { ISimulationController } from '../contracts/ISimulationController'
import type { ISimulationEngine } from '../contracts/ISimulationEngine'
import type { ISimulationObserver } from '../contracts/ISimulationObserver'
import type { SimulationState } from './SimulationState'
import type { BoardFactory } from '../contracts/BoardFactory'
import type { IGameRules } from '../contracts/IGameRules'
import type { ISimulationStrategy } from '../contracts/ISimulationStrategy'

// Intervalo por defecto entre generaciones y mínimo permitido (en milisegundos).
export const DEFAULT_INTERVAL_MS = 100
export const MIN_INTERVAL_MS = 16

// Controlador: maneja el tiempo, el estado de la simulación y avisa a los observadores.
// El cálculo de cada generación lo delega en el motor.
export class SimulationController implements ISimulationController {
  // Estado interno: motor, suscriptores, tablero actual, contador, velocidad,
  // timer (null = pausado) y fábrica para crear tableros nuevos.
  private readonly engine: ISimulationEngine
  private readonly observers = new Set<ISimulationObserver>()
  private board: IBoard
  private generation = 0
  private intervalMs: number
  private timerId: ReturnType<typeof setInterval> | null = null
  private readonly createBoard: BoardFactory

  // Recibe las piezas desde afuera. Sin fábrica de tableros, resize lanza un error.
  constructor(engine: ISimulationEngine, initialBoard: IBoard, intervalMs = DEFAULT_INTERVAL_MS, createBoard?: BoardFactory) {
    this.engine = engine
    this.board = initialBoard
    this.intervalMs = SimulationController.validateInterval(intervalMs)
    this.createBoard = createBoard ?? (() => { throw new Error('No se configuró una fábrica de tableros.') })
  }

  // Inicia el avance automático (no hace nada si ya está corriendo).
  start(): void {
    if (this.timerId !== null) return 
    this.timerId = setInterval(() => this.advance(), this.intervalMs)
    this.notify()
  }

  // Detiene el avance (no hace nada si ya está pausado).
  pause(): void {
    if (this.timerId === null) return
    this.stopTimer()
    this.notify()
  }

  // Avanza una sola generación, solo si está pausado.
  step(): void {
    if (this.timerId !== null) return 
    this.advance()
  }

  // Pausa, mata todas las células y vuelve el contador a 0.
  reset(): void {
    this.stopTimer()
    this.board.clear()
    this.generation = 0
    this.notify()
  }

  // Pausa, crea un tablero vacío del tamaño pedido y vuelve el contador a 0.
  resize(width: number, height: number): void {
    this.stopTimer()
    this.board = this.createBoard(width, height)
    this.generation = 0
    this.notify()
  }

  // Cambian reglas o algoritmo en el motor y avisan a los observadores.
  setRules(rules: IGameRules): void {
    this.engine.setRules(rules)
    this.notify()
  }

  setStrategy(strategy: ISimulationStrategy): void {
    this.engine.setStrategy(strategy)
    this.notify()
  }

  // Cambia la velocidad. Si está corriendo, reinicia el timer con el nuevo intervalo.
  setSpeed(intervalMs: number): void {
    this.intervalMs = SimulationController.validateInterval(intervalMs)
    if (this.timerId !== null) {
      this.stopTimer()
      this.timerId = setInterval(() => this.advance(), this.intervalMs)
    }
    this.notify()
  }

  // Invierte el estado de una célula (clic en el tablero).
  toggleCell(x: number, y: number): void {
    this.board.setCell(x, y, !this.board.isAlive(x, y))
    this.notify()
  }

  // Foto del estado actual. El tablero se pasa por referencia, no es una copia.
  getState(): SimulationState {
    return {
      board: this.board,
      generation: this.generation,
      isRunning: this.timerId !== null,
      intervalMs: this.intervalMs,
    }
  }

  // Suscribe un observador, le manda el estado actual y devuelve cómo desuscribirlo.
  subscribe(observer: ISimulationObserver): () => void {
    this.observers.add(observer)
    observer.onStateChange(this.getState()) 
    return () => this.observers.delete(observer)
  }


  // Calcula la siguiente generación, suma el contador y avisa.
  private advance(): void {
    this.board = this.engine.nextGeneration(this.board)
    this.generation++
    this.notify()
  }

  // Cancela el timer si existe.
  private stopTimer(): void {
    if (this.timerId !== null) {
      clearInterval(this.timerId)
      this.timerId = null
    }
  }

  // Avisa a todos los observadores. Si uno falla, los demás igual se enteran.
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

  // Rechaza intervalos inválidos y aplica el mínimo.
  private static validateInterval(ms: number): number {
    if (!Number.isFinite(ms) || ms <= 0) {
      throw new RangeError(`Intervalo inválido: ${ms}`)
    }
    return Math.max(ms, MIN_INTERVAL_MS)
  }
}
