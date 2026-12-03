import { useEffect, useState } from 'react'

// Rango del control de velocidad (ms entre generaciones). El controller aplica su propio mínimo.
// El slider va de lento (izquierda) a rápido (derecha), así que su valor es el intervalo invertido.
// Límites y paso del slider.
const MIN_SPEED_MS = 20
const MAX_SPEED_MS = 1000
const SPEED_STEP_MS = 10

// Cuánto tiempo se muestra el error de las reglas antes de ocultarse.
const ERROR_DURATION_MS = 4000

// Convierte un texto como "2,3" en una lista de números.
const parseNeighbors = (value: string) => value.split(',').map((item) => Number(item.trim()))

// Dos listas son la misma regla si tienen los mismos valores, sin importar orden ni repetidos.
const sameNeighbors = (first: readonly number[], second: readonly number[]) => {
  const firstSet = new Set(first)
  const secondSet = new Set(second)
  return firstSet.size === secondSet.size && [...firstSet].every((value) => secondSet.has(value))
}

// Props: valores actuales de la simulación y funciones para cada acción.
interface ControlsProps {
  readonly isRunning: boolean
  readonly width: number
  readonly height: number
  readonly intervalMs: number
  readonly appliedBirth: readonly number[]
  readonly appliedSurvival: readonly number[]
  readonly onStart: () => void
  readonly onPause: () => void
  readonly onStep: () => void
  readonly onReset: () => void
  readonly onResize: (width: number, height: number) => void
  readonly onSpeedChange: (intervalMs: number) => void
  readonly onRulesChange: (birth: number[], survival: number[]) => void
  readonly strategy: 'basic' | 'optimized'
  readonly onStrategyChange: (strategy: 'basic' | 'optimized') => void
}

export default function Controls({ isRunning, width, height, intervalMs, appliedBirth, appliedSurvival, onStart, onPause, onStep, onReset, onResize, onSpeedChange, onRulesChange, strategy, onStrategyChange }: ControlsProps) {
  // Valores que se están editando y todavía no se aplicaron, más el error de reglas.
  const [nextWidth, setNextWidth] = useState(width)
  const [nextHeight, setNextHeight] = useState(height)
  const [birth, setBirth] = useState(appliedBirth.join(','))
  const [survival, setSurvival] = useState(appliedSurvival.join(','))
  const [rulesError, setRulesError] = useState<{ text: string } | null>(null)

  // Cada error nuevo es un objeto nuevo: el timer se reinicia y el aviso se oculta a los 4 segundos.
  useEffect(() => {
    if (!rulesError) return
    const timeoutId = setTimeout(() => setRulesError(null), ERROR_DURATION_MS)
    return () => clearTimeout(timeoutId)
  }, [rulesError])

  // Valida las reglas escritas y, si están bien, las aplica.
  const applyRules = () => {
    const nextBirth = parseNeighbors(birth)
    const nextSurvival = parseNeighbors(survival)
    if ([...nextBirth, ...nextSurvival].some((value) => !Number.isInteger(value) || value < 0 || value > 8)) {
      setRulesError({ text: 'Usá números enteros entre 0 y 8, separados por comas.' })
      return
    }
    setRulesError(null)
    onRulesChange(nextBirth, nextSurvival)
  }

  // Sirven para deshabilitar los botones "Aplicar" si no hay cambios.
  const sizeUnchanged = nextWidth === width && nextHeight === height
  const rulesUnchanged = sameNeighbors(parseNeighbors(birth), appliedBirth) && sameNeighbors(parseNeighbors(survival), appliedSurvival)

  return (
    <div className="controls" role="group" aria-label="Configuración y reglas">
      <h2 className="controls-title">Configuración y reglas</h2>
      {/* Tamaño del tablero. */}
      <div className="control-group" role="group" aria-label="Tamaño del tablero">
        <span className="size-label">Tamaño del tablero (ancho: 5–100, alto: 5–60)</span>
        <label>Ancho <input type="number" min="5" max="100" value={nextWidth} onChange={(event) => setNextWidth(Number(event.target.value))} /></label>
        <label>Alto <input type="number" min="5" max="60" value={nextHeight} onChange={(event) => setNextHeight(Number(event.target.value))} /></label>
        <button type="button" onClick={() => onResize(nextWidth, nextHeight)} disabled={isRunning || sizeUnchanged || nextWidth < 5 || nextWidth > 100 || nextHeight < 5 || nextHeight > 60}>Aplicar tamaño</button>
      </div>
      {/* Reglas de nacimiento y supervivencia. */}
      <div className="control-group" role="group" aria-label="Reglas">
        <span className="size-label">Reglas (vecinos separados por comas)</span>
        <label>Nacimiento <input type="text" value={birth} onChange={(event) => setBirth(event.target.value)} /></label>
        <label>Supervivencia <input type="text" value={survival} onChange={(event) => setSurvival(event.target.value)} /></label>
        <button type="button" onClick={applyRules} disabled={isRunning || rulesUnchanged}>Aplicar reglas</button>
        <span className="rules-error" role="alert">{rulesError?.text}</span>
      </div>
      {/* Selección del algoritmo. */}
      <div className="control-group" role="group" aria-label="Algoritmo de simulación">
        <span className="size-label">Algoritmo de simulación</span>
        <label>Estrategia <select value={strategy} disabled={isRunning} onChange={(event) => onStrategyChange(event.target.value as 'basic' | 'optimized')}><option value="basic">Básica</option><option value="optimized">Optimizada</option></select></label>
      </div>
      {/* Velocidad: el valor del slider está invertido respecto del intervalo. */}
      <div className="control-group" role="group" aria-label="Velocidad de simulación">
        <span className="size-label">Velocidad (tiempo entre generaciones)</span>
        <label className="speed-label"><span>Más lenta</span><input type="range" min={MIN_SPEED_MS} max={MAX_SPEED_MS} step={SPEED_STEP_MS} value={MIN_SPEED_MS + MAX_SPEED_MS - intervalMs} onChange={(event) => onSpeedChange(MIN_SPEED_MS + MAX_SPEED_MS - Number(event.target.value))} aria-label="Velocidad de la simulación: izquierda más lenta, derecha más rápida" /><span>Más rápida</span></label>
        <output className="speed-value" aria-live="polite">{intervalMs} ms por generación</output>
      </div>
      {/* Botones: iniciar, pausar, avanzar y reiniciar. */}
      <div className="control-actions" role="group" aria-label="Controles de simulación">
        <button type="button" onClick={onStart} disabled={isRunning}>Iniciar</button>
        <button type="button" onClick={onPause} disabled={!isRunning}>Pausar</button>
        <button type="button" onClick={onStep} disabled={isRunning}>Avanzar</button>
        <button type="button" onClick={onReset}>Reiniciar</button>
      </div>
    </div>
  )
}
