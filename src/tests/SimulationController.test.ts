import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { SimulationController } from '../core/controller/SimulationController'
import type { IBoard } from '../core/contracts/IBoard'
import type { ISimulationEngine } from '../core/contracts/ISimulationEngine'
import type { SimulationState } from '../core/controller/SimulationState'

class FakeBoard implements IBoard {
  readonly width = 3
  readonly height = 3
  cells = new Set<string>()
  isAlive(x: number, y: number) { return this.cells.has(`${x},${y}`) }
  setCell(x: number, y: number, alive: boolean) {
    alive ? this.cells.add(`${x},${y}`) : this.cells.delete(`${x},${y}`)
  }
  clear() { this.cells.clear() }
}

const fakeEngine: ISimulationEngine = { nextGeneration: vi.fn((b: IBoard) => b) }

describe('SimulationController', () => {
  let board: FakeBoard
  let controller: SimulationController

  beforeEach(() => {
    vi.useFakeTimers()
    board = new FakeBoard()
    controller = new SimulationController(fakeEngine, board, 100)
  })
  afterEach(() => vi.useRealTimers())

  it('step avanza una generación', () => {
    controller.step()
    expect(controller.getState().generation).toBe(1)
  })

  it('start avanza con el tiempo y pause lo detiene', () => {
    controller.start()
    vi.advanceTimersByTime(300)
    expect(controller.getState().generation).toBe(3)
    controller.pause()
    vi.advanceTimersByTime(300)
    expect(controller.getState().generation).toBe(3)
  })

  it('reset vuelve a generación 0, pausa y limpia el tablero', () => {
    board.setCell(1, 1, true)
    controller.start()
    vi.advanceTimersByTime(200)
    controller.reset()
    const s = controller.getState()
    expect(s.generation).toBe(0)
    expect(s.isRunning).toBe(false)
    expect(board.isAlive(1, 1)).toBe(false)
  })

  it('notifica a los observadores y permite desuscribirse', () => {
    const states: SimulationState[] = []
    const unsubscribe = controller.subscribe({ onStateChange: s => states.push(s) })
    controller.step()
    unsubscribe()
    controller.step()
    expect(states.map(s => s.generation)).toEqual([0, 1])
  })

  it('setSpeed cambia la velocidad en ejecución', () => {
    controller.start()
    controller.setSpeed(50)
    vi.advanceTimersByTime(200)
    expect(controller.getState().generation).toBe(4)
  })

  it('toggleCell invierte una célula', () => {
    controller.toggleCell(0, 0)
    expect(board.isAlive(0, 0)).toBe(true)
  })
})