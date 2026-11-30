import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { setTimeout as delay } from 'node:timers/promises'
import { catalogVersion } from '../../src/catalog.js'
import { withChromium } from './chromium.mjs'
import { finish } from './recorded-capture.mjs'

const appUrl = process.env.LIBRASIA_TEST_URL
const testValidation = process.env.LIBRASIA_TEST_VALIDATION === '1'
const draftUrl = process.env.LIBRASIA_TEST_DRAFT_URL
const timingReport = process.env.LIBRASIA_TEST_TIMING_REPORT
const copyTiming = process.env.LIBRASIA_TEST_COPY_TIMING === '1'
const videoFile = process.env.LIBRASIA_TEST_VIDEO

async function copyRecordedTiming({ navigate, evaluate, waitUntil, page, permission }, url) {
  const normal = new URL('/#praticar/exercicios', url).href
  const capture = new URL('/?validacao=1#praticar/exercicios', url).href
  const panel = 'document.querySelector("[data-validation-measurement]")'
  const click = selector => evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`, true)
  await navigate(normal)
  assert.equal(await evaluate(`!!${panel}`), false)
  await navigate(capture)
  await waitUntil(`${panel}?.hidden`)
  await click('[data-stage="1"]')
  await permission(url.origin, 'granted')
  await page('Browser.setPermission', { permission: { name: 'clipboard-read' }, setting: 'granted', origin: url.origin })
  await click('[data-camera-toggle]')
  await waitUntil('document.querySelector("[data-camera-state]").textContent === "Ativa"')
  assert.match(await evaluate('document.querySelector("[data-validation-camera]:not([hidden])").textContent'), /\d+ × \d+ px$/)
  await click('[data-attempt]')
  await waitUntil('document.querySelector("[data-capture-status]").dataset.state === "recording"', 15000)
  assert.equal(await evaluate(`${panel}.hidden`), true)
  const stopAt = await evaluate('Math.round(document.querySelector("video").currentTime * 1000) + 1000')
  const result = await evaluate(`(${finish})(false, ${stopAt})`, true, 15000)
  assert.equal(result.reason, 'no-hand')
  assert.equal(result.timing.trigger, 'manual')
  assert.equal(result.timing.classifierCalls, 0)
  assert.ok(result.timing.initialLoadMs > 0 && result.timing.extractionMs.length > 0)
  assert.equal(await evaluate(`${panel}.hidden`), false)

  const raw = JSON.stringify(result.timing)
  const status = 'document.querySelector("[data-copy-status]").textContent'
  await click('[data-copy-measurement]')
  await waitUntil(`${status} === "Medição copiada."`)
  assert.equal(await evaluate('navigator.clipboard.readText()', true), raw)

  await evaluate('navigator.clipboard.writeText = () => Promise.reject(new Error("clipboard indisponível"))')
  await click('[data-copy-measurement]')
  await waitUntil(`${status} === "Copie o JSON selecionado."`)
  assert.deepEqual(await evaluate(`(() => {
    const input = document.querySelector('[data-manual-copy]:not([hidden]) textarea')
    return [input.readOnly, input === document.activeElement, input.value.slice(input.selectionStart, input.selectionEnd)]
  })()`), [true, true, raw])

  await click('[data-attempt]')
  assert.equal(await evaluate(`${panel}.hidden`), true)
  assert.equal(await evaluate('document.querySelector("[data-manual-copy] textarea").value'), '')
  return result.timing
}

test('a ficha local abre no pacote e exporta observações com a versão servida', {
  skip: !appUrl || !testValidation,
  timeout: copyTiming ? 50000 : 25000,
}, async context => {
  if (copyTiming) assert.ok(videoFile && !timingReport, 'Use um vídeo sem mãos e dispense o relatório de medição anterior.')
  const url = new URL('/validacao/', appUrl)
  const files = ['/commit.txt', '/models/isolated.onnx', '/models/isolated.json']
  const [commitFile, model, manifest] = await Promise.all(files.map(async file => {
    const response = await fetch(new URL(file, url))
    assert.ok(response.ok, file)
    return Buffer.from(await response.arrayBuffer())
  }))
  const sha256 = bytes => createHash('sha256').update(bytes).digest('hex')
  const commit = commitFile.toString().trim()
  assert.match(commit, /^[a-f0-9]{40}$/u)
  const version = { commit, catalog: catalogVersion, avatar: commit, modelSha256: sha256(model), manifestSha256: sha256(manifest) }
  const alphabetManifest = await fetch(new URL('/models/alphabet.json', url))
  if (alphabetManifest.ok) {
    const reference = await readFile(new URL('../../ml/evidence/demonstracao-modelos.sha256', import.meta.url), 'utf8')
    const names = reference.split('\n').map(line => line.split('  ')[1]).filter(name => name?.startsWith('alphabet'))
    const checksums = await Promise.all(names.map(async name => {
      const response = await fetch(new URL('/models/' + name, url))
      if (response.status === 404 && !['alphabet.json', 'alphabet.onnx'].includes(name)) return ''
      assert.ok(response.ok, name)
      return sha256(Buffer.from(await response.arrayBuffer())) + '  ' + name + '\n'
    }))
    version.alphabetSha256 = sha256(checksums.join(''))
  } else {
    assert.equal(alphabetManifest.status, 404)
  }
  let timing = { trigger: 'manual', decisionMs: 17.25, initialLoadMs: 300, extractionMs: [12.5, 14], classifierCalls: 0 }
  if (timingReport) {
    const report = JSON.parse(await readFile(timingReport, 'utf8'))
    assert.equal(report.build.commit, commit)
    assert.equal(report.decisions[0].reason, 'no-hand')
    timing = report.decisions[0].timing
    assert.equal(timing.trigger, 'manual')
    assert.equal(timing.classifierCalls, 0)
    assert.ok(timing.initialLoadMs > 0 && timing.extractionMs.length > 0)
  }
  const downloads = await mkdtemp(join(tmpdir(), 'librasia-validacao-'))
  context.after(() => rm(downloads, { recursive: true, force: true }))

  await withChromium(async browser => {
    const { navigate, evaluate, waitUntil, page, listen } = browser
    const requests = []
    listen('Network.requestWillBeSent', ({ request }) => requests.push(request))
    await page('Network.enable')
    await page('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: downloads })
    if (copyTiming) timing = await copyRecordedTiming(browser, url)
    const browserStorage = 'JSON.stringify([Object.entries(localStorage), Object.entries(sessionStorage)])'
    const storageBefore = copyTiming ? await evaluate(browserStorage) : '[[],[]]'
    await navigate(url.href)
    if (copyTiming) {
      assert.deepEqual(await evaluate(`Array.from(document.querySelectorAll('#capture-links:not([hidden]) a'), link =>
        [link.getAttribute('href'), link.target])`), [
        ['/?validacao=1#praticar/exercicios', '_blank'], ['/?validacao=1#area-livre', '_blank'],
      ])
    }
    await evaluate('document.querySelector("#load-version").click()')
    await waitUntil('document.querySelector("#version-status").textContent === "Versão do pacote preenchida."')
    assert.deepEqual(await evaluate(`(() => {
      const fields = document.querySelector('#session-form').elements
      return Object.fromEntries(${JSON.stringify(Object.keys(version))}.map(name => [name, fields[name].value]))
    })()`), version)

    await evaluate(`(() => {
      const form = document.querySelector('#session-form')
      for (const [name, value] of Object.entries({
        sessionId: 'S01', participantId: 'P01', reviewerId: 'R01', outsideTraining: 'unknown',
        reviewerProfile: 'other', reviewerIndependent: 'no', system: 'Linux de teste',
        browser: 'Chromium', cpu: 'CPU de teste', gpu: 'GPU de teste', camera: 'Câmera de teste',
        cameraWidth: 640, cameraHeight: 480, sampleIntervalMs: 100,
      })) form.elements[name].value = value
      form.elements.consent.checked = true
      form.requestSubmit()
    })()`)
    await waitUntil('!document.querySelector("#workflow").hidden')

    await evaluate(`(() => {
      const form = document.querySelector('#attempt-form')
      for (const [name, value] of Object.entries({
        flow: 'guided', target: 'cinco', condition: 'no-hand', lighting: 'regular', framing: 'adequate',
        referenceLabel: 'none', decision: 'inconclusive',
      })) form.elements[name].value = value
      form.elements.flow.dispatchEvent(new Event('change', { bubbles: true }))
      form.elements.captureTiming.focus()

      const checkpoint = document.querySelector('select[name="hands-return"]')
      checkpoint.value = 'inconclusive'
      checkpoint.dispatchEvent(new Event('change', { bubbles: true }))
    })()`)
    await page('Input.insertText', { text: JSON.stringify(timing) })
    assert.equal(await evaluate('document.querySelector("[name=classifierCalls]").disabled'), true)
    await evaluate('document.querySelector("#attempt-form").requestSubmit()')
    assert.equal(await evaluate('document.querySelector("#count").textContent'), '1 tentativa registrada.')
    assert.equal(await evaluate('document.querySelector("[name=captureTiming]").value'), '')
    assert.equal(await evaluate('document.querySelector("[name=classifierCalls]").disabled'), false)
    await evaluate('document.querySelector("#download").click()', true)
    await waitUntil('document.querySelector("#download-status").textContent.startsWith("Download solicitado.")')

    const path = join(downloads, 'librasia-validacao-S01.json')
    let exported
    for (let attempt = 0; attempt < 40; attempt += 1) {
      try {
        exported = JSON.parse(await readFile(path, 'utf8'))
        break
      } catch (error) {
        if (error.code !== 'ENOENT') throw error
        await delay(50)
      }
    }
    assert.ok(exported, 'O Chromium deve salvar o JSON da sessão.')
    assert.deepEqual(exported.version, version)
    assert.equal(exported.checkpoints['hands-return'], 'inconclusive')
    assert.equal(exported.checkpoints['alphabet-n'], 'pending')
    assert.equal(exported.attempts[0].application.decision, 'inconclusive')
    assert.equal(exported.attempts[0].application.classifierCalls, 0)
    assert.deepEqual(exported.attempts[0].application.captureTiming, timing)
    assert.deepEqual(exported.attempts[0].application.latency, { milliseconds: timing.decisionMs, method: 'instrumented' })
    assert.equal(exported.summary.byCondition['no-hand'], 1)
    assert.ok(requests.some(({ url: requested }) => requested === new URL('versao.json', url).href))
    assert.ok(requests.every(request => new URL(request.url).origin === url.origin && request.method === 'GET'))
    assert.equal(await evaluate(browserStorage), storageBefore)
  }, { videoFile: copyTiming ? videoFile : undefined })
})

test('a ficha identifica o pacote compilado com alterações locais como rascunho', {
  skip: !draftUrl,
  timeout: 15000,
}, async () => {
  const url = new URL('/validacao/', draftUrl)
  const response = await fetch(new URL('/commit.txt', url))
  assert.ok(response.ok)
  const revision = (await response.text()).trim()
  assert.match(revision, /^rascunho [a-f0-9]{40}$/u)
  const metadata = await fetch(new URL('versao.json', url))
  assert.ok(metadata.ok)
  assert.equal((await metadata.json()).commit, revision)

  await withChromium(async ({ navigate, evaluate, waitUntil }) => {
    await navigate(url.href)
    await evaluate('document.querySelector("#load-version").click()')
    await waitUntil('document.querySelector("#version-status").textContent.startsWith("Pacote de rascunho.")')
    assert.deepEqual(await evaluate(`(() => {
      const fields = document.querySelector('#session-form').elements
      return [fields.commit.value, fields.avatar.value, fields.modelSha256.value]
    })()`), ['', '', ''])
    assert.equal(await evaluate('document.querySelector("#load-version").disabled'), false)
  })
})
