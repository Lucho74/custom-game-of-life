import { useState } from 'react'

interface ControlsProps {
  readonly isRunning: boolean
  readonly width: number
  readonly height: number
  readonly onStart: () => void
  readonly onPause: () => void
  readonly onStep: () => void
  readonly onReset: () => void
  readonly onResize: (width: number, height: number) => void
  readonly onRulesChange: (birth: number[], survival: number[]) => void
  readonly strategy: 'basic' | 'optimized'
  readonly onStrategyChange: (strategy: 'basic' | 'optimized') => void
}

export default function Controls({ isRunning, width, height, onStart, onPause, onStep, onReset, onResize, onRulesChange, strategy, onStrategyChange }: ControlsProps) {
  const [nextWidth, setNextWidth] = useState(width)
  const [nextHeight, setNextHeight] = useState(height)
  const [birth, setBirth] = useState('3')
  const [survival, setSurvival] = useState('2,3')
  const [rulesError, setRulesError] = useState('')

  const applyRules = () => {
    const parse = (value: string) => value.split(',').map((item) => Number(item.trim()))
    const nextBirth = parse(birth)
    const nextSurvival = parse(survival)
    if ([...nextBirth, ...nextSurvival].some((value) => !Number.isInteger(value) || value < 0 || value > 8)) {
      setRulesError('Usá números enteros entre 0 y 8, separados por comas.')
      return
    }
    setRulesError('')
    onRulesChange(nextBirth, nextSurvival)
  }

  return (
    <div className="controls" role="group" aria-label="Configuración y reglas">
      <h2 className="controls-title">Configuración y reglas</h2>
      <div className="control-group" role="group" aria-label="Tamaño del tablero">
        <span className="size-label">Tamaño del tablero (ancho: 5–100, alto: 5–60)</span>
        <label>Ancho <input type="number" min="5" max="100" value={nextWidth} onChange={(event) => setNextWidth(Number(event.target.value))} /></label>
        <label>Alto <input type="number" min="5" max="60" value={nextHeight} onChange={(event) => setNextHeight(Number(event.target.value))} /></label>
        <button type="button" onClick={() => onResize(nextWidth, nextHeight)} disabled={isRunning || nextWidth < 5 || nextWidth > 100 || nextHeight < 5 || nextHeight > 60}>Aplicar tamaño</button>
      </div>
      <div className="control-group" role="group" aria-label="Reglas">
        <span className="size-label">Reglas (vecinos separados por comas)</span>
        <label>Nacimiento <input type="text" value={birth} onChange={(event) => setBirth(event.target.value)} /></label>
        <label>Supervivencia <input type="text" value={survival} onChange={(event) => setSurvival(event.target.value)} /></label>
        <button type="button" onClick={applyRules} disabled={isRunning}>Aplicar reglas</button>
        {rulesError && <span className="rules-error" role="alert">{rulesError}</span>}
      </div>
      <div className="control-group" role="group" aria-label="Algoritmo de simulación">
        <span className="size-label">Algoritmo de simulación</span>
        <label>Estrategia <select value={strategy} disabled={isRunning} onChange={(event) => onStrategyChange(event.target.value as 'basic' | 'optimized')}><option value="basic">Básica</option><option value="optimized">Optimizada</option></select></label>
      </div>
      <div className="control-actions" role="group" aria-label="Controles de simulación">
        <button type="button" onClick={onStart} disabled={isRunning}>Iniciar</button>
        <button type="button" onClick={onPause} disabled={!isRunning}>Pausar</button>
        <button type="button" onClick={onStep} disabled={isRunning}>Avanzar</button>
        <button type="button" onClick={onReset}>Reiniciar</button>
      </div>
    </div>
  )
}
