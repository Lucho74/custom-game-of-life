import { describe, it, expect, vi } from 'vitest'
import { SimulationEngine } from '../core/engine/SimulationEngine'
import { BasicStrategy } from '../core/engine/strategies/BasicStrategy'
import { OptimizedStrategy } from '../core/engine/strategies/OptimizedStrategy'
import type { IBoard } from '../core/contracts/IBoard'
import type { IGameRules } from '../core/contracts/IGameRules'
import type { ISimulationStrategy } from '../core/contracts/ISimulationStrategy'
import {
  boardFromPattern,
  conwayRules,
  createArrayBoard,
  highLifeRules,
  patternOf,
  randomBoard,
} from './engineHelpers'

const strategies: [string, () => ISimulationStrategy][] = [
  ['BasicStrategy', () => new BasicStrategy(createArrayBoard)],
  ['OptimizedStrategy', () => new OptimizedStrategy(createArrayBoard)],
]

describe.each(strategies)('%s con reglas de Conway', (_name, makeStrategy) => {
  const step = (board: IBoard) => makeStrategy().calculate(board, conwayRules)

  it('un bloque (vida estable) no cambia', () => {
    const block = ['......', '.##...', '.##...', '......']
    expect(patternOf(step(boardFromPattern(block)))).toEqual(block)
  })

  it('un parpadeador oscila con período 2', () => {
    const horizontal = ['.....', '.....', '.###.', '.....', '.....']
    const vertical = ['.....', '..#..', '..#..', '..#..', '.....']
    const first = step(boardFromPattern(horizontal))
    expect(patternOf(first)).toEqual(vertical)
    expect(patternOf(step(first))).toEqual(horizontal)
  })

  it('un planeador se desplaza (1,1) cada 4 generaciones', () => {
    const start = ['.#......', '..#.....', '###.....', '........', '........', '........', '........', '........']
    const after4 = ['........', '..#.....', '...#....', '.###....', '........', '........', '........', '........']
    let board = boardFromPattern(start)
    const strategy = makeStrategy()
    for (let i = 0; i < 4; i++) board = strategy.calculate(board, conwayRules)
    expect(patternOf(board)).toEqual(after4)
  })

  it('una célula aislada muere y un tablero vacío sigue vacío', () => {
    expect(patternOf(step(boardFromPattern(['...', '.#.', '...'])))).toEqual(['...', '...', '...'])
    expect(patternOf(step(boardFromPattern(['...', '...', '...'])))).toEqual(['...', '...', '...'])
  })

  it('evolución simultánea: no modifica el tablero recibido y devuelve otro', () => {
    const original = ['.....', '.....', '.###.', '.....', '.....']
    const board = boardFromPattern(original)
    const next = step(board)
    expect(next).not.toBe(board)
    expect(patternOf(board)).toEqual(original)
  })

  it('bordes cerrados: lo que está fuera del tablero cuenta como muerto', () => {
    // Línea vertical sobre el borde izquierdo: solo nace (1,2) y sobrevive (0,2).
    const board = boardFromPattern(['...', '#..', '#..', '#..', '...'])
    expect(patternOf(step(board))).toEqual(['...', '...', '##.', '...', '...'])
  })

  it('funciona en tableros no cuadrados y de una sola fila o columna', () => {
    // En una fila, la del medio tiene 2 vecinos y sobrevive; los extremos tienen 1 y mueren.
    expect(patternOf(step(boardFromPattern(['###'])))).toEqual(['.#.'])
    expect(patternOf(step(boardFromPattern(['#', '#', '#'])))).toEqual(['.', '#', '.'])
  })
})

describe('equivalencia entre estrategias', () => {
  const ruleSets: [string, IGameRules][] = [
    ['Conway', conwayRules],
    ['HighLife', highLifeRules],
  ]

  it.each(ruleSets)('Basic y Optimized dan el mismo tablero en cada generación (%s)', (_name, rules) => {
    const basic = new BasicStrategy(createArrayBoard)
    const optimized = new OptimizedStrategy(createArrayBoard)
    let a = randomBoard(41, 29, 1234)
    let b = randomBoard(41, 29, 1234)

    for (let generation = 1; generation <= 40; generation++) {
      a = basic.calculate(a, rules)
      b = optimized.calculate(b, rules)
      expect(patternOf(b), `generación ${generation}`).toEqual(patternOf(a))
    }
  })

  it('OptimizedStrategy se mantiene correcta al reutilizarse con tableros de otro tamaño', () => {
    const basic = new BasicStrategy(createArrayBoard)
    const optimized = new OptimizedStrategy(createArrayBoard)
    for (const [w, h, seed] of [[10, 10, 1], [30, 7, 2], [10, 10, 3], [1, 12, 4]] as const) {
      const board = randomBoard(w, h, seed)
      expect(patternOf(optimized.calculate(board, conwayRules))).toEqual(
        patternOf(basic.calculate(board, conwayRules)),
      )
    }
  })
})

describe('SimulationEngine', () => {
  const blinker = ['.....', '.....', '.###.', '.....', '.....']

  it('delega el cálculo en la estrategia usando las reglas configuradas', () => {
    const calculate = vi.fn((board: IBoard, _rules: IGameRules) => createArrayBoard(board.width, board.height))
    const engine = new SimulationEngine({ calculate }, conwayRules)
    const board = boardFromPattern(blinker)
    engine.nextGeneration(board)
    expect(calculate).toHaveBeenCalledWith(board, conwayRules)
  })

  it('permite cambiar de estrategia en tiempo de ejecución con el mismo resultado', () => {
    const engine = new SimulationEngine(new BasicStrategy(createArrayBoard), conwayRules)
    const withBasic = patternOf(engine.nextGeneration(boardFromPattern(blinker)))
    engine.setStrategy(new OptimizedStrategy(createArrayBoard))
    const withOptimized = patternOf(engine.nextGeneration(boardFromPattern(blinker)))
    expect(withOptimized).toEqual(withBasic)
  })

  it('permite cambiar las reglas', () => {
    const engine = new SimulationEngine(new BasicStrategy(createArrayBoard), conwayRules)
    const seed = ['......', '..##..', '.#..#.', '..##..', '......']
    const conway = patternOf(engine.nextGeneration(boardFromPattern(seed)))
    engine.setRules({ nextState: () => false })
    const extinction = patternOf(engine.nextGeneration(boardFromPattern(seed)))
    expect(extinction).not.toEqual(conway)
    expect(extinction.every(row => !row.includes('#'))).toBe(true)
  })

  it('rechaza una estrategia que devuelve el mismo tablero (rompería la evolución simultánea)', () => {
    const engine = new SimulationEngine({ calculate: board => board }, conwayRules)
    expect(() => engine.nextGeneration(boardFromPattern(blinker))).toThrow()
  })
})
