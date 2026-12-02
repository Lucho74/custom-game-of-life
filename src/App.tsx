import { useEffect, useMemo, useRef, useState } from 'react'
import GameBoard from './components/GameBoard'
import Controls from './components/Controls'
import Statistics from './components/Statistics'
import { Board } from './core/board/Board'
import { SimulationController } from './core/controller/SimulationController'
import type { SimulationState } from './core/controller/SimulationState'
import { SimulationEngine } from './core/engine/SimulationEngine'
import { BasicStrategy } from './core/engine/strategies/BasicStrategy'
import { OptimizedStrategy } from './core/engine/strategies/OptimizedStrategy'
import { GameRules } from './core/rules/GameRules'
import './App.css'

function App() {
  const controller = useMemo(() => {
    const createBoard = (width: number, height: number) => new Board(width, height)
    const engine = new SimulationEngine(new BasicStrategy(createBoard), new GameRules())
    return new SimulationController(engine, new Board(32, 20), 120, createBoard)
  }, [])
  const [state, setState] = useState<SimulationState>(() => controller.getState())
  const [revision, setRevision] = useState(0)
  const [strategy, setStrategy] = useState<'basic' | 'optimized'>('basic')
  const [rules, setRules] = useState<{ birth: number[], survival: number[] }>({ birth: [3], survival: [2, 3] })
  const [notice, setNotice] = useState<{ id: number, text: string } | null>(null)
  const noticeId = useRef(0)

  const showNotice = (text: string) => setNotice({ id: ++noticeId.current, text })

  useEffect(() => controller.subscribe({ onStateChange: (nextState) => 
    { setState(nextState); setRevision((value) => value + 1) } }), [controller])

  useEffect(() => {
    if (!notice) return
    const timeoutId = setTimeout(() => setNotice(null), 2500)
    return () => clearTimeout(timeoutId)
  }, [notice])

  const aliveCells = useMemo(() => {
    let count = 0
    for (let y = 0; y < state.board.height; y++) {
      for (let x = 0; x < state.board.width; x++) {
        if (state.board.isAlive(x, y)) count++
      }
    }
    return count
  }, [state.board])

  return (
    <main className="app">
      <header>
        <p className="eyebrow">CONWAY’S GAME OF LIFE</p>
        <h1>Juego de la Vida</h1>
        <p>Un universo de células, generación tras generación.</p>
      </header>
      <section className="workspace" aria-label="Simulación">
        <Controls key={`${state.board.width}-${state.board.height}`} isRunning={state.isRunning} width={state.board.width} height={state.board.height} intervalMs={state.intervalMs} appliedBirth={rules.birth} appliedSurvival={rules.survival} onSpeedChange={(intervalMs) => controller.setSpeed(intervalMs)} strategy={strategy} onStrategyChange={(nextStrategy) => { setStrategy(nextStrategy); controller.setStrategy(nextStrategy === 'optimized' ? new OptimizedStrategy((width, height) => new Board(width, height)) : new BasicStrategy((width, height) => new Board(width, height))); showNotice('Cambios aplicados') }} onStart={() => controller.start()} onPause={() => controller.pause()} onStep={() => controller.step()} onReset={() => controller.reset()} onResize={(width, height) => { controller.resize(width, height); showNotice('Cambios aplicados') }} onRulesChange={(birth, survival) => { controller.setRules(new GameRules({ birth, survival })); setRules({ birth, survival }); showNotice('Cambios aplicados') }} />
        <GameBoard board={state.board} revision={revision} onToggleCell={(x, y) => controller.toggleCell(x, y)} />
        <Statistics generation={state.generation} aliveCells={aliveCells} />
      </section>
      <p className="notice">
        Hacé clic sobre el tablero para crear células y usá los controles para ejecutar la simulación.
      </p>
      <div className="toast-region" role="status" aria-live="polite">
        {notice && <div key={notice.id} className="toast">{notice.text}</div>}
      </div>
    </main>
  )
}

export default App
