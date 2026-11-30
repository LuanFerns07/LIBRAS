import assert from 'node:assert/strict'
import test from 'node:test'
import { handOverlay } from '../src/recognition/hand-overlay.js'

function harness() {
  let joints = 0
  const context = {
    clearRect() {}, beginPath() {}, moveTo() {}, lineTo() {}, stroke() {}, fill() {},
    arc() { joints++ },
  }
  const canvas = { width: 640, height: 480, hidden: false, getContext: () => context }
  const video = { videoWidth: 640, videoHeight: 480 }
  const overlay = handOverlay(canvas, video)
  return {
    overlay,
    paint(frame) {
      joints = 0
      overlay.paint(frame)
      return joints
    },
  }
}

const hand = Array.from({ length: 21 }, (_, index) => ({ x: .25 + index / 200, y: .3 + index / 200, z: 0 }))
const absent = { leftHand: [], rightHand: [], timestamp: 0 }

test('mantém cada mão por até 450 ms numa falha breve e limpa após a janela', () => {
  const { paint } = harness()
  assert.equal(paint({ leftHand: hand, rightHand: hand, timestamp: 100 }), 42)
  assert.equal(paint({ ...absent, timestamp: 200 }), 42)
  assert.equal(paint({ ...absent, rightHand: hand, timestamp: 250 }), 42)
  assert.equal(paint({ ...absent, rightHand: hand, timestamp: 400 }), 42)
  assert.equal(paint({ ...absent, timestamp: 551 }), 21)
  assert.equal(paint({ ...absent, timestamp: 850 }), 21)
  assert.equal(paint({ ...absent, timestamp: 851 }), 0)
})

test('clear remove imediatamente os pontos lembrados', () => {
  const { overlay, paint } = harness()
  assert.equal(paint({ leftHand: hand, rightHand: [], timestamp: 100 }), 21)
  overlay.clear()
  assert.equal(paint({ leftHand: [], rightHand: [], timestamp: 110 }), 0)
})
