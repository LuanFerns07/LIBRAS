import test from 'node:test'
import assert from 'node:assert/strict'
import { recordUseDay, readStreak } from '../src/streak.js'

function storage() {
  const map = new Map()
  return { getItem: key => map.get(key) ?? null, setItem: (key, value) => map.set(key, value) }
}

test('counts each local calendar day once and extends consecutive streaks', () => {
  const store = storage()
  const first = recordUseDay(store, new Date(2026, 2, 28, 23, 50))
  const repeated = recordUseDay(store, new Date(2026, 2, 28, 23, 59))
  const next = recordUseDay(store, new Date(2026, 2, 29, 0, 5))
  assert.equal(first.current, 1)
  assert.deepEqual(repeated, first)
  assert.equal(next.current, 2)
  assert.equal(next.best, 2)
  assert.equal(next.totalDays, 2)
})

test('resets after a missed day while preserving the record', () => {
  const store = storage()
  recordUseDay(store, new Date(2026, 4, 1))
  recordUseDay(store, new Date(2026, 4, 2))
  const gap = recordUseDay(store, new Date(2026, 4, 4))
  assert.deepEqual(gap, { current: 1, best: 2, totalDays: 3, lastActive: '2026-05-04' })
  assert.deepEqual(readStreak(store), gap)
})

test('Área Livre pode abrir quando o navegador bloqueia localStorage', () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    get() { throw new Error('Storage blocked') },
  })
  try {
    assert.equal(recordUseDay(undefined, new Date(2026, 4, 1)).current, 1)
    assert.deepEqual(readStreak(), { current: 0, best: 0, totalDays: 0, lastActive: '' })
  } finally {
    if (original) Object.defineProperty(globalThis, 'localStorage', original)
    else delete globalThis.localStorage
  }
})
