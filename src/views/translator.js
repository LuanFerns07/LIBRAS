import { lesson, student, studentFortaleza } from '../catalog.js'
import { mountPlayerControls, playerMarkup } from '../player-controls.js'
import { translate } from '../translate.js'
import { mountCompactPanels, panelPicker } from './compact-panels.js'

export function mountTranslator(main, loadPlayer) {
  main.innerHTML = `
    <div class="page-heading">
      <h1>Português para Libras</h1>
      <p>Veja palavras do catálogo ou soletre um nome com o avatar.</p>
    </div>
    ${panelPicker('Tradutor', [['texto', 'Texto', 'translate-form'], ['avatar', 'Avatar', 'translate-avatar'], ['catalogo', 'Vocabulário', 'translate-catalog']])}
    <div class="split-layout translate-layout">
      <section class="panel content-panel" id="translate-form" data-compact-panel="texto">
        <h2>Texto em português</h2>
        <form class="stack">
          <div>
            <label class="field-label" for="translate-input">O que você quer demonstrar?</label>
            <textarea id="translate-input" name="texto" rows="4" maxlength="120" placeholder="Exemplo: Meu nome é Anna"></textarea>
          </div>
          <label class="check-label"><input type="checkbox" name="modo"> Soletrar como nome</label>
          <button type="submit" class="button primary">Gerar demonstração</button>
        </form>
        <p class="inline-status" data-translation-status role="status" hidden></p>
      </section>
      <section class="panel content-panel" id="translate-catalog" data-compact-panel="catalogo" aria-labelledby="translate-coverage-heading">
        <div class="coverage" id="translation-coverage">
          <h2 id="translate-coverage-heading">Vocabulário do tradutor</h2>
          <p>${[...lesson, student].map(entry => entry.label).join(', ')} e as frases “Bom dia”, “Meu nome é [nome]” e “Bom dia, meu nome é [nome]”. As sequências do avatar estão em revisão linguística.</p>
        </div>
        <div class="coverage">
          <h3>Formas de ALUNO</h3>
          <p>O reconhecimento foi avaliado com a forma do MINDS-Libras. No avatar, ela pode ser comparada com a forma bimanual histórica de Fortaleza, descrita como em desuso na pesquisa de 2016.</p>
          <div class="toolbar">
            <button type="button" class="button" data-student="minds">Forma do MINDS</button>
            <button type="button" class="button" data-student="fortaleza">Forma histórica de Fortaleza</button>
          </div>
          <p><a href="${studentFortaleza.reference}">Consultar a pesquisa sobre as variantes</a></p>
        </div>
      </section>
      <div id="translate-avatar" data-compact-panel="avatar">${playerMarkup('Demonstração em Libras')}</div>
    </div>`

  const player = mountPlayerControls(main, loadPlayer)
  const tabs = mountCompactPanels(main, key => { if (tabs.compact && key !== 'avatar') player.pause() })
  const form = main.querySelector('form')
  const input = form.elements.texto
  const mode = form.elements.modo
  const status = main.querySelector('[data-translation-status]')

  function reset() {
    player.setSequence([])
    status.hidden = true
    status.textContent = ''
  }
  input.addEventListener('input', reset)
  mode.addEventListener('change', reset)
  for (const button of main.querySelectorAll('[data-student]')) {
    button.addEventListener('click', () => {
      const entry = button.dataset.student === 'minds' ? student : studentFortaleza
      tabs.select('avatar', { focus: true })
      player.setSequence([entry], true)
      status.hidden = false
      status.dataset.state = 'ready'
      status.textContent = entry.label
    })
  }
  form.addEventListener('submit', event => {
    event.preventDefault()
    const result = translate(input.value, mode.checked ? 'name' : 'text')
    if (result.state === 'ready') tabs.select('avatar', { focus: true })
    player.setSequence(result.steps, result.state === 'ready')
    status.hidden = false
    status.dataset.state = result.state
    status.textContent = result.unsupported
      ? `${result.message} Trecho: ${result.unsupported}`
      : result.message
  })
  return () => {
    tabs.dispose()
    player.dispose()
  }
}
