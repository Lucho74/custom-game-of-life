import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Board } from '../core/board/Board.ts'
import type { BoundaryMode } from '../core/contracts/IBoard.ts'

test('el tablero comienza vacío y conserva sus dimensiones', () => {
  const board = new Board(5, 3)
  assert.equal(board.width, 5)
  assert.equal(board.height, 3)
  assert.equal(board.boundaryMode, 'finite')

  for (let y = 0; y < board.height; y++) {
    for (let x = 0; x < board.width; x++) {
      assert.equal(board.isAlive(x, y), false)
    }
  }
})

test('las células pueden activarse y desactivarse sin afectar a las demás', () => {
  const board = new Board(5, 3)
  board.setCell(4, 2, true)
  board.setCell(0, 0, true)
  assert.equal(board.isAlive(4, 2), true)
  assert.equal(board.isAlive(0, 0), true)
  assert.equal(board.isAlive(2, 1), false)
  assert.equal(board.isAlive(0, 2), false)
  board.setCell(4, 2, false)
  assert.equal(board.isAlive(4, 2), false)
  assert.equal(board.isAlive(0, 0), true)
})

test('clear limpia todas las células y permite seguir editando', () => {
  const board = new Board(3, 2, 'toroidal')
  for (let y = 0; y < board.height; y++) {
    for (let x = 0; x < board.width; x++) {
      board.setCell(x, y, true)
    }
  }
  board.clear()
  for (let y = 0; y < board.height; y++) {
    for (let x = 0; x < board.width; x++) {
      assert.equal(board.isAlive(x, y), false)
    }
  }
  assert.equal(board.boundaryMode, 'toroidal')
  board.setCell(1, 1, true)
  assert.equal(board.isAlive(1, 1), true)
})

test('los bordes finitos consideran muertas las células exteriores', () => {
  const board = new Board(3, 2)
  board.setCell(0, 0, true)
  for (const [x, y] of [[-1, 0], [3, 0], [0, -1], [0, 2], [-3, -2]]) {
    assert.equal(board.isAlive(x, y), false)
  }
})

test('los bordes toroidales conectan ambos ejes y normalizan múltiples vueltas', () => {
  const board = new Board(5, 3, 'toroidal')
  board.setCell(4, 2, true)
  assert.equal(board.isAlive(-1, 2), true)
  assert.equal(board.isAlive(4, -1), true)
  assert.equal(board.isAlive(-1, -1), true)
  assert.equal(board.isAlive(9, 5), true)
  assert.equal(board.isAlive(-11, -7), true)
  assert.equal(board.isAlive(5, 3), false)
})

test('se puede representar un tablero de una célula', () => {
  const board = new Board(1, 1, 'toroidal')
  board.setCell(0, 0, true)
  assert.equal(board.isAlive(-1, 1), true)
  board.clear()
  assert.equal(board.isAlive(0, 0), false)
})

test('setCell rechaza posiciones fuera del tablero en ambos modos', () => {
  for (const mode of ['finite', 'toroidal'] as const) {
    const board = new Board(3, 2, mode)
    board.setCell(0, 0, true)
    for (const [x, y] of [[-1, 0], [3, 0], [0, -1], [0, 2]]) {
      assert.throws(() => board.setCell(x, y, true), RangeError)
    }
    assert.equal(board.isAlive(0, 0), true)
  }
})

test('las coordenadas inválidas se rechazan al consultar y editar', () => {
  for (const mode of ['finite', 'toroidal'] as const) {
    const board = new Board(3, 2, mode)
    for (const invalid of [0.5, NaN, Infinity, -Infinity, Number.MAX_SAFE_INTEGER + 1]) {
      assert.throws(() => board.isAlive(invalid, 0), RangeError)
      assert.throws(() => board.isAlive(0, invalid), RangeError)
      assert.throws(() => board.setCell(invalid, 0, true), RangeError)
      assert.throws(() => board.setCell(0, invalid, true), RangeError)
    }
  }
})

test('se rechazan dimensiones y modos de borde inválidos', () => {
  for (const invalid of [0, -1, 1.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
    assert.throws(() => new Board(invalid, 3), RangeError)
    assert.throws(() => new Board(3, invalid), RangeError)
  }
  assert.throws(() => new Board(Number.MAX_SAFE_INTEGER, 2), RangeError)
  assert.throws(() => new Board(3, 2, 'invalid' as BoundaryMode), RangeError)
})
