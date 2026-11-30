import assert from 'node:assert/strict'
import { test } from 'node:test'
import { withChromium } from './chromium.mjs'

const appUrl = process.env.LIBRASIA_TEST_URL

test('Primeiro encontro pode ser concluído sem câmera e mantém o progresso', {
  skip: !appUrl,
  timeout: 60_000,
}, async () => {
  await withChromium(async ({ page, navigate, evaluate, waitUntil }) => {
    const click = selector => evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`, true)
    const text = selector => evaluate(`document.querySelector(${JSON.stringify(selector)}).textContent.trim()`)
    const open = hash => waitUntil(`location.hash === ${JSON.stringify(hash)} && !!document.querySelector('[data-question]')`)
    const answer = async (question, choice) => {
      await click(`[data-question="${question}"] input[value="${choice}"]`)
      await click(`[data-question="${question}"] [type="submit"]`)
    }

    await page('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true })
    await navigate(new URL('/', appUrl).href)
    await evaluate('document.querySelector("[data-pref-name]").value = "Pessoa de teste"')
    await click('.setup-actions button')
    assert.equal(await text('h1'), 'Primeiro encontro')
    assert.equal(await text('#trail-count'), '0 de 5 aulas concluídas')
    const avatarDownloaded = 'performance.getEntriesByType("resource").some(entry => /\\/player(?:-[^/]+)?\\.js(?:\\?|$)/.test(entry.name))'
    assert.equal(await evaluate(avatarDownloaded), false)
    await click('.trail-progress .primary')
    await open('#praticar/meu-nome')
    assert.equal(await evaluate('document.querySelector("video")'), null)
    assert.equal(await evaluate('document.querySelector("[data-player-step]").hidden'), true)
    await waitUntil('!!document.querySelector("[data-avatar] canvas")')
    assert.equal(await evaluate(avatarDownloaded), true)
    assert.equal(await evaluate('!!document.querySelector("[data-avatar] canvas").getContext("webgl2")'), true)
    await evaluate('document.querySelector("[data-speed]").value = ".65"; document.querySelector("[data-speed]").dispatchEvent(new Event("change"))')
    await click('[data-play]')
    await waitUntil('document.querySelector("[data-play]").textContent === "Reproduzir" && document.querySelector("[data-player-step]").textContent === "O"', 20000)
    await click('[data-restart]')
    assert.equal(await text('[data-player-step]'), 'I')
    await click('[data-go-activity]')
    assert.equal(await evaluate('document.querySelector("#lesson-demo").getClientRects().length'), 0)
    await answer(0, 0)
    assert.match(await text('[data-question] [role="status"]'), /tente outra vez/u)
    assert.equal(await evaluate('document.querySelector("[data-rehearsal]").hidden'), true)
    await answer(0, 1)
    assert.match(await text('[data-question] [role="status"]'), /I, V e O/u)
    await click('[data-go-rehearsal]')
    await evaluate('document.querySelector("#lesson-name").value = "123"')
    await click('[data-rehearsal-name] [type="submit"]')
    assert.match(await text('[data-rehearsal-name] [role="status"]'), /Use as letras/u)
    await evaluate('document.querySelector("#lesson-name").value = "Ânna‑Graça"')
    await click('[data-rehearsal-name] [type="submit"]')
    assert.equal(await text('[data-player-step]'), 'A')
    assert.equal(await evaluate('document.querySelector("#lesson-demo").getClientRects().length'), 1)
    await click('[data-compact-tab="ensaio"]')
    await click('[data-finish-lesson]')
    await page('Page.reload')
    await waitUntil('document.querySelector("[data-lesson-done]")?.textContent === "Aula concluída"')
    assert.equal(await evaluate('document.querySelector("#lesson-name").value'), '')
    await click('[data-compact-tab="ensaio"]')

    for (const [slug, choices, firstSign] of [
      ['bom-dia', [1], 'Bom'],
      ['por-favor', [2], 'Repetir'],
      ['obrigado', [0], 'Obrigado'],
      ['primeira-conversa', [1, 2, 0], 'A · Bom'],
    ]) {
      await click('[data-next-lesson]')
      await open('#praticar/' + slug)
      assert.equal(await evaluate('document.querySelector("video")'), null)

      assert.equal(await evaluate('document.querySelector("main a[href^=https]")'), null)
      assert.equal(await text('[data-player-step]'), firstSign)
      await waitUntil('!!document.querySelector("[data-avatar] canvas")')
      if (slug === 'por-favor') {
        await click('[data-play]')
        await waitUntil('document.querySelector("[data-player-step]").textContent === "Por favor"', 20000)
      }
      if (slug === 'primeira-conversa') {
        await click('[data-trail-turn="3"]')
        assert.equal(await text('[data-player-step]'), 'B · Obrigado')
        await click('[data-trail-turn="all"]')
        assert.equal(await text('[data-player-step]'), 'A · Bom')
      }
      await click('[data-go-activity]')
      for (const [question, choice] of choices.entries()) await answer(question, choice)
      assert.equal(await evaluate('document.querySelector("[data-rehearsal]").hidden'), false)
      await click('[data-go-rehearsal]')
      await click('[data-finish-lesson]')
    }

    await click('[data-next-lesson]')
    await waitUntil('document.querySelector("#trail-count")?.textContent === "5 de 5 aulas concluídas"')
    await page('Emulation.setDeviceMetricsOverride', { width: 320, height: 740, deviceScaleFactor: 1, mobile: true })
    await click('[data-theme-toggle]')
    assert.equal(await evaluate('document.documentElement.scrollWidth <= innerWidth'), true)
    await click('.trail-card')
    await open('#praticar/meu-nome')
    assert.equal(await evaluate('document.documentElement.scrollWidth <= innerWidth'), true)

    await click('[data-page="area-livre"]')
    await waitUntil('document.querySelector("main h1")?.textContent === "Área livre"')
    assert.equal(await evaluate('document.querySelectorAll(".letter-button").length'), 27)
    assert.equal(await evaluate('document.querySelector("[data-attempt], [data-attempt-parts], [data-signal-modes]")'), null)

    await click('[data-page="praticar"]')
    await waitUntil('!!document.querySelector(".trail-progress")')
    await click('.trail-progress a[href$="/exercicios"]')
    await waitUntil('!!document.querySelector("[data-practice-mode]")')
    assert.equal(await evaluate('document.querySelector("video").srcObject'), null)
    assert.equal(await evaluate('document.querySelector("[data-signal]").value'), 'signal-cinco')
  })
})
