import assert from 'node:assert/strict'
import test from 'node:test'
import { setTimeout as delay } from 'node:timers/promises'
import { trackHands } from '../src/recognition/hand-tracking.js'

test('processa cada callback de vídeo mesmo quando mediaTime permanece constante', async t => {
  const original = {
    Worker: globalThis.Worker,
    VideoFrame: globalThis.VideoFrame,
    location: globalThis.location,
  }
  const callbacks = new Map()
  const received = []
  let nextCallback = 0
  let worker

  class Frame {
    constructor(_video, { timestamp }) { this.timestamp = timestamp }
    close() {}
  }
  class WorkerMock {
    constructor(url) {
      this.url = url
      this.messages = []
      worker = this
      queueMicrotask(() => this.onmessage({ data: { type: 'ready' } }))
    }
    postMessage(message) {
      this.messages.push(message)
      queueMicrotask(() => this.onmessage({ data: { type: 'frame', hands: { leftHand: [], rightHand: [] } } }))
    }
    terminate() {}
  }
  const video = {
    readyState: 2,
    videoWidth: 640,
    videoHeight: 480,
    currentTime: 0,
    requestVideoFrameCallback(callback) {
      const id = ++nextCallback
      callbacks.set(id, callback)
      return id
    },
    cancelVideoFrameCallback(id) { callbacks.delete(id) },
  }

  globalThis.Worker = WorkerMock
  globalThis.VideoFrame = Frame
  globalThis.location = { href: 'http://localhost/' }
  t.after(() => {
    globalThis.Worker = original.Worker
    globalThis.VideoFrame = original.VideoFrame
    if (original.location === undefined) delete globalThis.location
    else globalThis.location = original.location
  })

  const tracker = trackHands(video, { onFrame: frame => received.push(frame), onError() {}, onStall() {} })
  t.after(() => tracker.close())
  await delay(0)

  for (const now of [100, 150, 200]) {
    const [id, callback] = callbacks.entries().next().value
    callbacks.delete(id)
    callback(now, { mediaTime: 0 })
    await delay(0)
  }

  assert.equal(worker.messages.length, 3)
  assert.deepEqual(received.map(frame => frame.timestamp), [100, 150, 200])
})
