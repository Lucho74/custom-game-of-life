import assert from 'node:assert/strict'
import { test } from 'node:test'
import { GameRules } from '../core/rules/GameRules.ts'

test('Conway aplica B3/S23 para todos los estados y cantidades de vecinos', () => {
  const rules = new GameRules()
  for (let neighbors = 0; neighbors <= 8; neighbors++) {
    assert.equal(rules.nextState(false, neighbors), neighbors === 3)
    assert.equal(rules.nextState(true, neighbors), neighbors === 2 || neighbors === 3)
  }
})

test('HighLife permite nacimientos con seis vecinos sin cambiar la supervivencia', () => {
  const rules = new GameRules({ birth: [3, 6], survival: [2, 3] })
  assert.equal(rules.nextState(false, 6), true)
  assert.equal(rules.nextState(true, 6), false)
  assert.equal(new GameRules().nextState(false, 6), false)
})

test('se pueden configurar nacimiento y supervivencia de forma independiente', () => {
  assert.equal(new GameRules({ birth: [] }).nextState(false, 3), false)
  assert.equal(new GameRules({ birth: [] }).nextState(true, 2), true)
  assert.equal(new GameRules({ survival: [] }).nextState(true, 3), false)
  assert.equal(new GameRules({ survival: [] }).nextState(false, 3), true)
})

test('las reglas admiten cero y ocho vecinos, duplicados y conjuntos vacíos', () => {
  const rules = new GameRules({ birth: [0, 8, 8], survival: [] })
  assert.equal(rules.nextState(false, 0), true)
  assert.equal(rules.nextState(false, 8), true)
  assert.equal(rules.nextState(true, 0), false)
  assert.equal(rules.nextState(true, 8), false)
})

test('las reglas conservan su configuración ante cambios en los arrays originales', () => {
  const birth = [3]
  const survival = [2, 3]
  const rules = new GameRules({ birth, survival })
  birth.push(6)
  survival.length = 0
  assert.equal(rules.nextState(false, 6), false)
  assert.equal(rules.nextState(true, 2), true)
})

test('se rechazan cantidades de vecinos inválidas en configuración y evaluación', () => {
  const rules = new GameRules()
  for (const invalid of [-1, 9, 2.5, NaN, Infinity]) {
    assert.throws(() => new GameRules({ birth: [invalid] }), RangeError)
    assert.throws(() => new GameRules({ survival: [invalid] }), RangeError)
    assert.throws(() => rules.nextState(false, invalid), RangeError)
    assert.throws(() => rules.nextState(true, invalid), RangeError)
  }
})
