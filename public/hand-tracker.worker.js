function fingersPointDown(points, aspect) {
  const [wrist, index, middle, little] = [0, 5, 9, 17].map(joint => points[joint])
  const distance = (first, second) => Math.hypot(
    (first.x - second.x) * aspect, first.y - second.y, (first.z - second.z) * aspect)
  const palm = Math.max(distance(wrist, middle), distance(index, little))
  return Math.min(points[8].y - index.y, points[12].y - middle.y) > .7 * palm
}

async function start() {
  const { FilesetResolver, HandLandmarker } = await import('./runtime/vision_bundle.mjs')
  const runtime = new URL('./runtime/', self.location.href)
  const files = await FilesetResolver.forVisionTasks(new URL('mediapipe', runtime).href)
  const openTask = (numHands, runningMode = 'VIDEO') => HandLandmarker.createFromOptions(files, {
    baseOptions: {
      delegate: 'CPU',
      modelAssetPath: new URL('hand_landmarker.task', runtime).href,
    },
    runningMode,
    numHands,
    minHandDetectionConfidence: .6,
    minHandPresenceConfidence: .6,
    minTrackingConfidence: .55,
  })
  const task = await openTask(2)
  const canvas = typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(1, 1) : null
  const context = canvas?.getContext('2d', { alpha: false })
  let alternateTask
  let alternateRequested = false
  let closeupTask
  let closeupRequested = false
  let nextCloseup = 0

  function detectCloseup(frame, timestamp) {
    if (!context || timestamp < nextCloseup) return
    if (!closeupRequested) {
      closeupRequested = true
      openTask(2, 'IMAGE').then(loaded => { closeupTask = loaded }, () => {})
    }
    if (!closeupTask) return
    try {
      // A leitura ampliada é mais cara que a leitura principal. Limite-a também
      // quando encontra mãos, para não bloquear a fila do worker em cada quadro.
      nextCloseup = timestamp + 125
      // Simula afastar a câmera, acrescentando espaço ao redor da imagem.
      const width = frame.displayWidth ?? frame.width
      const height = frame.displayHeight ?? frame.height
      const scale = .625
      const margin = (1 - scale) / 2
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
      }
      context.resetTransform()
      context.fillStyle = '#181818'
      context.fillRect(0, 0, width, height)
      context.drawImage(frame, width * margin, height * margin, width * scale, height * scale)
      const result = closeupTask.detect(canvas)
      if (!result.landmarks.some(points => points.length === 21)) {
        nextCloseup = timestamp + 125
        return
      }
      const { landmarks, handedness } = result
      return collectHands(landmarks, handedness, points => points.map(({ x, y, z }) => ({
        x: (x - margin) / scale, y: (y - margin) / scale, z: z / scale,
      })))
    } catch {
      closeupTask?.close()
      closeupTask = undefined
    }
  }

  function collectHands(landmarks, handedness, mapPoints, worldLandmarks) {
    const hands = { leftHand: [], rightHand: [] }
    for (const [index, points] of landmarks.entries()) {
      if (points.length !== 21) continue
      const preferred = handedness[index]?.[0]?.categoryName === 'Right' ? 'rightHand' : 'leftHand'
      const other = preferred === 'leftHand' ? 'rightHand' : 'leftHand'
      const key = hands[preferred].length ? other : preferred
      hands[key] = mapPoints ? mapPoints(points) : points
      if (worldLandmarks?.[index]?.length === 21) {
        hands[key === 'leftHand' ? 'leftWorld' : 'rightWorld'] = worldLandmarks[index]
      }
    }
    return hands
  }

  function confirmN(frame, timestamp, result) {
    if (!context) return
    if (!alternateRequested) {
      alternateRequested = true
      openTask(1).then(loaded => { alternateTask = loaded }, () => {})
    }
    const category = result.handedness[0]?.[0]
    const points = result.landmarks[0]
    const width = frame.displayWidth ?? frame.width
    const height = frame.displayHeight ?? frame.height
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }
    if (!alternateTask || result.landmarks.length !== 1 || category?.categoryName !== 'Right' ||
        points?.length !== 21 || !fingersPointDown(points, width / height)) return

    try {
      context.setTransform(-1, 0, 0, 1, width, 0)
      context.drawImage(frame, 0, 0, width, height)
      const { landmarks: [alternate] } = alternateTask.detectForVideo(canvas, timestamp)
      if (alternate?.length === 21 && Math.hypot(1 - alternate[0].x - points[0].x, alternate[0].y - points[0].y) < .1) {
        return alternate.map(point => ({ ...point, x: 1 - point.x }))
      }
    } catch {
      alternateTask = undefined
    }
  }

  self.onmessage = ({ data: { frame, timestamp, readLetters, showOverlay } }) => {
    try {
      const result = task.detectForVideo(frame, timestamp)
      const hands = collectHands(result.landmarks, result.handedness, undefined, readLetters ? result.worldLandmarks : undefined)
      // A segunda leitura serve à sobreposição, que pode mostrar mãos fora da pose usada pelo leitor.
      const closeupHands = showOverlay && !hands.leftHand.length && !hands.rightHand.length
        ? detectCloseup(frame, timestamp) : undefined
      const alternateHand = readLetters ? confirmN(frame, timestamp, result) : undefined
      self.postMessage({ type: 'frame', hands, alternateHand, closeupHands })
    } catch {
      self.postMessage({ type: 'error' })
    } finally {
      frame.close()
    }
  }
  self.postMessage({ type: 'ready' })
}

start().catch(() => self.postMessage({ type: 'error' }))
