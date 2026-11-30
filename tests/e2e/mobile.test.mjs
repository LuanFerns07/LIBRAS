import assert from 'node:assert/strict'
import { test } from 'node:test'
import { withChromium } from './chromium.mjs'

const site = process.env.LIBRASIA_TEST_URL
const videoFile = process.env.LIBRASIA_TEST_LETTER_VIDEO

test('a navegação inferior e as abas cabem no celular e a câmera é liberada ao mudar de painel', {
  skip: !site,
  timeout: 70_000,
}, async () => {
  await withChromium(async ({ navigate, page, permission, evaluate, waitUntil }) => {
    const origin = new URL(site).origin
    const at = selector => `document.querySelector(${JSON.stringify(selector)})`
    const tab = key => `[data-compact-tab="${key}"]`
    const tap = async selector => {
      const point = await evaluate(`(() => {
        const element = ${at(selector)}
        element.scrollIntoView({ block: 'nearest' })
        const { x, y, width, height } = element.getBoundingClientRect()
        const point = { x: x + width / 2, y: y + height / 2 }
        if (!element.contains(document.elementFromPoint(point.x, point.y))) throw new Error('Controle encoberto: ' + ${JSON.stringify(selector)})
        return point
      })()`)
      await page('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] })
      await page('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    }
    const visible = selector => evaluate(`Boolean(${at(selector)}?.getClientRects().length)`)
    const checkFit = async width => {
      assert.equal(await evaluate('document.documentElement.scrollWidth'), width)
      assert.deepEqual(await evaluate(`(() => {
        const bar = document.querySelector('.app-nav')
        const rect = bar.getBoundingClientRect()
        return { position: getComputedStyle(bar).position, bottom: Math.round(rect.bottom), targets: [...bar.children].length,
          touchable: [...bar.children].every(link => link.getBoundingClientRect().height >= 44),
          height: innerHeight }
      })()`), { position: 'fixed', bottom: await evaluate('innerHeight'), targets: 4, touchable: true, height: await evaluate('innerHeight') })
    }
    const viewport = (width, height) => page('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: true })
    const open = async route => {
      await tap(`[data-page="${route}"]`)
      await waitUntil(`document.querySelector('.app-nav [aria-current]')?.dataset.page === ${JSON.stringify(route)}`)
    }

    await viewport(320, 568)
    await page('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 })
    await navigate(origin + '/')
    await evaluate('document.querySelector("[data-pref-name]").value = "Pessoa de teste"')
    await tap('.setup-actions button')
    await checkFit(320)

    await open('tradutor')
    assert.equal(await visible('#translate-form'), true)
    assert.equal(await visible('#translate-avatar'), false)
    await evaluate('document.querySelector("#translate-input").value = "Bom dia, meu nome é Ivo"')
    await tap('#translate-form button[type=submit]')
    assert.equal(await visible('#translate-avatar'), true)
    assert.equal(await visible('#translate-form'), false)
    await tap(tab('catalogo'))
    assert.equal(await visible('#translate-catalog'), true)
    await checkFit(320)

    await open('area-livre')
    assert.equal(await visible('#free-camera'), true)
    assert.equal(await visible('#free-alphabet'), false)
    assert.equal(await visible('#free-text'), false)
    await permission(origin, 'granted')
    await tap('[data-camera-toggle]')
    await waitUntil('document.querySelector("video").srcObject?.getVideoTracks()[0]?.readyState === "live"')
    await evaluate('window.trackBeforePanel = document.querySelector("video").srcObject.getVideoTracks()[0]')
    if (videoFile) {
      await waitUntil('document.querySelector("[data-live-character]").textContent === "B"', 18000)
      await tap('[data-quick-letter]')
      assert.equal(await evaluate('document.querySelector("[data-free-preview]").textContent'), 'B')
    }
    await tap('[data-edit-transcription]')
    assert.equal(await visible('#free-text'), true)
    if (videoFile) assert.equal(await evaluate('document.querySelector("#transcription").value'), 'B')
    assert.equal(await evaluate('window.trackBeforePanel.readyState'), 'ended')
    await evaluate('document.querySelector("#transcription").value = "Meu texto"; document.querySelector("#transcription").dispatchEvent(new Event("input"))')
    await tap(tab('alfabeto'))
    await tap('.letter-grid button:last-child')
    assert.equal(await evaluate('document.querySelector("[data-player-step]").textContent'), 'Ç')
    assert.ok(await evaluate(`(() => {
      const stage = document.querySelector('[data-avatar]').getBoundingClientRect()
      return stage.top >= document.querySelector('.compact-picker').getBoundingClientRect().bottom - 1
        && stage.bottom <= document.querySelector('.app-nav').getBoundingClientRect().top + 1
    })()`))
    await checkFit(320)

    await viewport(390, 844)
    await open('saiba-mais')
    assert.equal(await visible('.reference-list'), true)
    await checkFit(390)

    await open('praticar')
    await tap('.trail-progress > a:last-child')
    await waitUntil('location.hash === "#praticar/exercicios" && !!document.querySelector("#exercise-avatar")')
    assert.equal(await visible('#exercise-avatar'), true)
    assert.equal(await visible('#exercise-camera'), false)
    await tap('[data-stage="1"]')
    assert.equal(await visible('#exercise-camera'), true)
    await tap(tab('progresso'))
    assert.equal(await visible('#exercise-progress'), true)
    assert.equal(await visible('#exercise-camera'), false)
    await checkFit(390)

    await viewport(844, 390)
    await open('area-livre')
    await checkFit(844)
    assert.equal(await evaluate('document.querySelector("[data-free-preview]").textContent'), 'Meu texto')
    await tap(tab('alfabeto'))
    await checkFit(844)
  }, { videoFile })
})
