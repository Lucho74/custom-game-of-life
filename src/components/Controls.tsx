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
}

export default function Controls({ isRunning, width, height, onStart, onPause, onStep, onReset, onResize }: ControlsProps) {
  const [nextWidth, setNextWidth] = useState(width)
  const [nextHeight, setNextHeight] = useState(height)

  return (
    <div className="controls" role="group" aria-label="Controles de simulación">
      <button type="button" onClick={onStart} disabled={isRunning}>Iniciar</button>
      <button type="button" onClick={onPause} disabled={!isRunning}>Pausar</button>
      <button type="button" onClick={onStep} disabled={isRunning}>Avanzar</button>
      <button type="button" onClick={onReset}>Reiniciar</button>
      <span className="size-label">Tamaño del tablero (ancho: 5–100, alto: 5–60)</span>
      <label>Ancho <input type="number" min="5" max="100" value={nextWidth} onChange={(event) => setNextWidth(Number(event.target.value))} /></label>
      <label>Alto <input type="number" min="5" max="60" value={nextHeight} onChange={(event) => setNextHeight(Number(event.target.value))} /></label>
      <button type="button" onClick={() => onResize(nextWidth, nextHeight)} disabled={isRunning || nextWidth < 5 || nextWidth > 100 || nextHeight < 5 || nextHeight > 60}>Aplicar tamaño</button>
    </div>
  )
}
