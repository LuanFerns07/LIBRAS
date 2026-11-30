import { captureMarkup, mountCapture } from '../capture-panel.js'
import { mountSpeech } from '../speech.js'
import { alphabetMarkup, mountAlphabet } from './alphabet.js'
import { mountCompactPanels, panelPicker } from './compact-panels.js'
import { mountGuidedTour } from '../guided-tour.js'
import { recordUseDay, streakMarkup } from '../streak.js'

export function mountFree(main, { loadPlayer, openEngine, draft }) {
  main.innerHTML = `
    <div class="page-top">
      <div class="page-heading">
        <h1>Área livre</h1>
        <p>Consulte o alfabeto no avatar e sinalize uma letra por vez para a câmera.</p>
        <button class="button tour-trigger" type="button" data-start-tour>Como usar a Área livre</button>
      </div>
      ${streakMarkup(recordUseDay())}
    </div>
    ${panelPicker('Área livre', [['camera', 'Câmera', 'free-camera'], ['alfabeto', 'Alfabeto', 'free-alphabet'], ['texto', 'Transcrição', 'free-text']])}
    <div class="media-layout free-layout">
      <div class="free-camera-panel" id="free-camera" data-compact-panel="camera">
        ${captureMarkup({ letterRanking: true, lettersOnly: true })}
        <div class="panel content-panel free-quick-text">
          <p data-free-preview aria-live="polite">Transcrição vazia</p>
          <div class="toolbar">
            <button class="button primary" type="button" data-quick-letter disabled>Adicionar letra</button>
            <button class="button" type="button" data-add-space>Inserir espaço</button>
            <button class="button" type="button" data-edit-transcription>Editar texto</button>
          </div>
        </div>
      </div>
      ${alphabetMarkup()}
      <section class="panel content-panel free-transcription" id="free-text" data-compact-panel="texto">
        <h2>Transcrição</h2>
        <label for="transcription" class="field-label">Texto editável</label>
        <textarea id="transcription" rows="4" placeholder="Adicione as letras detectadas ou digite aqui."></textarea>
        <div class="toolbar">
          <button class="button" type="button" data-add-letter disabled>Adicionar letra</button>
          <button class="button" type="button" data-add-space>Inserir espaço</button>
          <button class="button primary" type="button" data-speak>Ouvir</button>
          <button class="button" type="button" data-clear>Limpar texto</button>
        </div>
        <p class="inline-status" role="status" data-voice-status hidden></p>
      </section>
    </div>`

  const transcription = main.querySelector('#transcription')
  transcription.value = draft.text
  const voiceStatus = main.querySelector('[data-voice-status]')
  const addLetter = main.querySelector('[data-add-letter]')
  const quickLetter = main.querySelector('[data-quick-letter]')
  const preview = main.querySelector('[data-free-preview]')
  const voice = mountSpeech(voiceStatus)
  const alphabet = mountAlphabet(main.querySelector('[data-alphabet-reference]'), loadPlayer)
  let currentLetter = null

  function renderPreview() {
    const end = transcription.value.slice(-100).trim()
    preview.textContent = end ? `${transcription.value.length > 100 ? '…' : ''}${end}` : 'Transcrição vazia'
  }

  function setTranscription(text) {
    if (transcription.value === text) return
    transcription.value = text
    voice.textChanged()
    renderPreview()
  }

  const capture = mountCapture(main, {
    openEngine,
    captureMode: () => 'letter',
    onLetter(label) {
      currentLetter = label
      addLetter.disabled = !label
      quickLetter.disabled = !label
    },
  })
  const tabs = mountCompactPanels(main, key => {
    if (!tabs.compact) return
    if (key !== 'camera') capture.stop()
    if (key !== 'alfabeto') alphabet.pause()
    if (key !== 'texto') voice.stop()
  })
  const disposeTour = mountGuidedTour(main, [
    { target: '.free-camera-panel', title: 'Pratique com a câmera', text: 'Posicione a mão diante da câmera e acompanhe a leitura das letras. A prévia ajuda a montar sua transcrição.' , activate: () => tabs.select('camera') },
    { target: '#free-alphabet', title: 'Consulte o alfabeto', text: 'Escolha uma letra para ver o avatar executar a configuração correspondente em Libras.', activate: () => tabs.select('alfabeto') },
    { target: '#free-text', title: 'Revise e ouça', text: 'Edite o texto, insira espaços e use Ouvir para escutar a transcrição.', activate: () => tabs.select('texto') },
  ])
  main.querySelector('[data-edit-transcription]').addEventListener('click', () => tabs.select('texto', { focus: true }))
  renderPreview()
  transcription.addEventListener('input', () => {
    voice.textChanged()
    renderPreview()
  })
  main.querySelector('[data-speak]').addEventListener('click', () => voice.speak(transcription.value))
  function appendLetter() {
    if (currentLetter) setTranscription(transcription.value + currentLetter)
  }
  for (const button of [addLetter, quickLetter]) button.addEventListener('click', appendLetter)
  for (const button of main.querySelectorAll('[data-add-space]')) {
    button.addEventListener('click', () => {
      if (transcription.value && !/\s$/u.test(transcription.value)) setTranscription(transcription.value + ' ')
    })
  }
  main.querySelector('[data-clear]').addEventListener('click', () => {
    voice.stop()
    transcription.value = ''
    renderPreview()
    voiceStatus.hidden = false
    voiceStatus.dataset.state = 'idle'
    voiceStatus.textContent = 'Texto limpo.'
    transcription.focus()
  })
  return () => {
    tabs.dispose()
    disposeTour()
    draft.text = transcription.value
    voice.stop()
    capture.dispose()
    alphabet.dispose()
  }
}
