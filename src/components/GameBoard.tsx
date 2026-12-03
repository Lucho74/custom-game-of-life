import { useEffect, useRef } from 'react'
import type { MouseEvent } from 'react'
import type { IBoard } from '../core/contracts/IBoard'

// Props: tablero a dibujar, revisión y qué hacer al hacer clic en una célula.
interface GameBoardProps {
  readonly board: IBoard
  readonly revision: number
  readonly onToggleCell: (x: number, y: number) => void
}

// Dibuja el tablero en un canvas.
export default function GameBoard({ board, revision, onToggleCell }: GameBoardProps) {
  // Referencia al canvas y tamaño de cada célula en píxeles.
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const cellSize = 20

  // Redibuja todo: fondo, grilla y células vivas. Usa revision porque el tablero
  // puede cambiar por dentro sin cambiar de referencia.
  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return
    canvas.width = board.width * cellSize
    canvas.height = board.height * cellSize
    context.fillStyle = '#0b1220'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.strokeStyle = '#1e293b'
    context.fillStyle = '#6ee7b7'
    for (let y = 0; y < board.height; y++) {
      for (let x = 0; x < board.width; x++) {
        const left = x * cellSize
        const top = y * cellSize
        context.strokeRect(left, top, cellSize, cellSize)
        if (board.isAlive(x, y)) context.fillRect(left + 1, top + 1, cellSize - 2, cellSize - 2)
      }
    }
  }, [board, revision])

  // Convierte la posición del clic en coordenadas de célula.
  const handleClick = (event: MouseEvent<HTMLCanvasElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect()
    const x = Math.floor(((event.clientX - bounds.left) / bounds.width) * board.width)
    const y = Math.floor(((event.clientY - bounds.top) / bounds.height) * board.height)
    if (x >= 0 && x < board.width && y >= 0 && y < board.height) onToggleCell(x, y)
  }

  return (
    <canvas
      ref={canvasRef}
      className="board"
      onClick={handleClick}
      role="grid"
      aria-label="Tablero del Juego de la Vida"
    >
      Tu navegador no soporta Canvas.
    </canvas>
  )
}
