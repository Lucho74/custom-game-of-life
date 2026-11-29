import type { IBoard } from './IBoard'

/**
 * Crea un tablero VACÍO (todas las células muertas) de las dimensiones dadas.
 * Permite que las estrategias generen la siguiente generación sin conocer la
 * clase concreta de tablero (ocultación de información).
 */
export type BoardFactory = (width: number, height: number) => IBoard
