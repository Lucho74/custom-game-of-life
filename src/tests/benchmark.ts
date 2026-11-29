// Benchmark de las estrategias. Se ejecuta con:  node src/tests/benchmark.ts
// (Node 22.18+; los imports llevan extensión .ts porque Node no la resuelve solo)
import { BasicStrategy } from '../core/engine/strategies/BasicStrategy.ts'
import { OptimizedStrategy } from '../core/engine/strategies/OptimizedStrategy.ts'
import { conwayRules, createArrayBoard, randomBoard } from './engineHelpers.ts'
import type { ISimulationStrategy } from '../core/contracts/ISimulationStrategy.ts'

const GENERATIONS = 20
const RUNS = 5

function measure(strategy: ISimulationStrategy, size: number): number {
  const times: number[] = []
  for (let run = 0; run < RUNS + 1; run++) {
    let board = randomBoard(size, size, 42)
    const start = performance.now()
    for (let i = 0; i < GENERATIONS; i++) board = strategy.calculate(board, conwayRules)
    const elapsed = performance.now() - start
    if (run > 0) times.push(elapsed) // la primera corrida es de calentamiento
  }
  return times.sort((a, b) => a - b)[Math.floor(times.length / 2)] // mediana
}

console.log(`${GENERATIONS} generaciones, mediana de ${RUNS} corridas\n`)
for (const size of [100, 300, 600]) {
  const basic = measure(new BasicStrategy(createArrayBoard), size)
  const optimized = measure(new OptimizedStrategy(createArrayBoard), size)
  console.log(
    `${size}x${size}  Basic: ${basic.toFixed(1)} ms   Optimized: ${optimized.toFixed(1)} ms   ` +
      `(${(basic / optimized).toFixed(1)}x más rápida)`,
  )
}
