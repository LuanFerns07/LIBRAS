import { mountPlayerControls, playerMarkup } from '../player-controls.js'
import { courtesy, spellingPause } from '../catalog.js'
import { translate } from '../translate.js'
import { mountCompactPanels, panelPicker } from './compact-panels.js'
import { mountGuidedTour } from '../guided-tour.js'
import { recordUseDay, streakMarkup } from '../streak.js'

const storageKey = 'librasia:primeiro-encontro:v1'
const sessionCompletions = new Set()
const route = '#praticar'
const exampleName = 'Ivo'

const repetition = [courtesy.repeat, courtesy.favor]
const introductionQuestion = {
  prompt: 'Você encontra uma colega pela manhã. Como inicia a conversa?',
  options: ['Agradeço e encerro a conversa.', 'Cumprimento com “Bom dia” e me apresento.', 'Peço que ela repita o nome.'],
  correct: 1,
  explanation: '“Bom dia” abre a conversa pela manhã. Depois, você pode se apresentar e soletrar seu nome.',
}
const repetitionQuestion = {
  prompt: 'Seu colega se apresentou, mas você perdeu algumas letras. O que pode pedir?',
  options: ['Que cumprimente você de novo.', 'Que escreva seu próprio nome no quadro.', 'Que soletre o nome de novo mais devagar, por favor.'],
  correct: 2,
  explanation: 'Pedir que a pessoa soletre de novo e mais devagar ajuda você a acompanhar cada letra.',
}
const thanksQuestion = {
  prompt: 'Em que momento faz sentido agradecer?',
  options: ['Depois que a colega repete o nome e você entende.', 'Ao pedir que a colega soletre seu nome novamente.', 'Ao dizer o seu nome pela primeira vez.'],
  correct: 0,
  explanation: 'Agradeça depois que a colega repetir a soletração para você.',
}

const lessons = [
  {
    id: 'meu-nome',
    title: 'Soletrar meu nome',
    summary: 'Use o alfabeto manual para dizer seu nome letra por letra.',
    watch: 'Observe a ordem das letras. Use a velocidade reduzida para acompanhar a troca de uma letra para a próxima.',
    avatar: 'name',
    questions: [{
      prompt: 'Qual nome o avatar soletrou?',
      options: ['Eva', exampleName, 'Ivi'],
      correct: 1,
      explanation: 'O avatar soletrou I, V e O, nessa ordem.',
      retry: 'Reveja a primeira e a última letra e tente outra vez.',
    }],
    rehearse: 'Digite seu nome ou escolha um nome fictício. Acompanhe o avatar e depois soletre o nome de memória.',
  },
  {
    id: 'bom-dia',
    title: 'Dar bom dia e me apresentar',
    summary: 'Cumprimente alguém pela manhã e se apresente em Libras.',
    watch: 'Observe a saudação e, depois da pausa, acompanhe a apresentação e a soletração.',
    avatar: 'introduction',
    questions: [introductionQuestion],
    rehearse: 'Use seu nome ou um nome fictício. Cumprimente, faça a apresentação e termine soletrando o nome.',
  },
  {
    id: 'por-favor',
    title: 'Pedir para repetir, por favor',
    summary: 'Peça que a outra pessoa soletre o nome de novo.',
    watch: 'Veja o movimento da mão em “Repetir” e a aproximação das duas mãos em “Por favor”.',
    sequence: repetition,
    questions: [repetitionQuestion],
    rehearse: 'Imagine que perdeu a última letra. Repita os dois sinais com o avatar e ensaie o pedido olhando para a outra pessoa.',
  },
  {
    id: 'obrigado',
    title: 'Dizer obrigado ou obrigada',
    summary: 'Agradeça depois de entender o nome da outra pessoa.',
    watch: 'Veja como a mão começa perto da testa e se afasta para a frente.',
    sequence: [courtesy.thanks],
    questions: [thanksQuestion],
    rehearse: 'Imagine que a outra pessoa acabou de repetir o nome para você. Reproduza o sinal de agradecimento junto com o avatar.',
  },
  {
    id: 'primeira-conversa',
    title: 'Fazer uma primeira conversa',
    summary: 'Junte saudação, apresentação, pedido e agradecimento.',
    watch: 'Veja a conversa completa ou escolha uma fala para repetir. A legenda do avatar indica quem está sinalizando.',
    questions: [introductionQuestion, repetitionQuestion, thanksQuestion],
    rehearse: 'Escolha um papel, ensaie suas falas e depois troque de papel. Se estiver só, faça os dois.',
    dialogue: [
      ['A', 'Apresentação', 'Cumprimente com “Bom dia” e se apresente soletrando o nome.',
        translate(`Bom dia, meu nome é ${exampleName}`).steps],
      ['B', 'Pedido', 'Você perdeu uma letra. Peça que a outra pessoa repita o nome, por favor.', repetition],
      ['A', 'Soletração', 'Soletre o nome mais uma vez, pausando entre as letras.', translate(exampleName, 'name').steps],
      ['B', 'Agradecimento', 'Agradeça.', [courtesy.thanks]],
    ],
  },
]

function readCompleted(storage) {
  const completed = new Set(sessionCompletions)
  try {
    const saved = JSON.parse(storage?.getItem(storageKey))
    for (const { id } of lessons) if (saved?.[id] === true) completed.add(id)
  } catch {}
  return completed
}

function lessonLink(lesson) {
  return `${route}/${lesson.id}`
}

function mountOverview(main, completed) {
  const next = lessons.find(lesson => !completed.has(lesson.id))
  main.innerHTML = `
    <div class="page-top">
      <div class="page-heading">
        <p class="eyebrow">Trilha de aulas</p>
        <h1>Primeiro encontro</h1>
        <p>Aprenda a cumprimentar, se apresentar e conversar em Libras no primeiro dia de aula.</p>
        <button class="button tour-trigger" type="button" data-start-tour>Como usar as aulas</button>
      </div>
      ${streakMarkup(recordUseDay())}
    </div>
    <div class="trail-layout">
      <aside class="panel content-panel trail-progress">
        <h2>Seu progresso</h2>
        <p class="trail-big" aria-hidden="true"><strong>${completed.size}</strong>/${lessons.length}</p>
        <div class="lesson-progress">
          <p id="trail-count">${completed.size} de ${lessons.length} aulas concluídas</p>
          <progress aria-labelledby="trail-count" max="${lessons.length}" value="${completed.size}"></progress>
        </div>
        ${next ? `<a class="button primary" href="${lessonLink(next)}">${completed.size ? 'Continuar trilha' : 'Começar primeira aula'}</a>`
          : '<p>Você concluiu a trilha e pode rever qualquer aula.</p>'}
        <a href="${route}/exercicios">Abrir exercícios com câmera</a>
      </aside>
      <ol class="trail-list" aria-label="Aulas da trilha">
        ${lessons.map((lesson, index) => `
          <li><a class="panel trail-card${lesson === next ? ' is-next' : ''}${completed.has(lesson.id) ? ' is-done' : ''}" href="${lessonLink(lesson)}">
            <span class="trail-number" aria-hidden="true">${index + 1}</span>
            <span class="trail-card-text">
              <strong>${lesson.title}</strong>
              <span>${lesson.summary}</span>
            </span>
            ${completed.has(lesson.id) ? '<span class="trail-done">Concluída</span>' : lesson === next ? '<span class="trail-next">Próxima</span>' : '<span class="trail-chevron" aria-hidden="true">›</span>'}
          </a></li>`).join('')}
      </ol>
    </div>`
  return mountGuidedTour(main, [
    { target: '.trail-progress', title: 'Acompanhe seu progresso', text: 'Veja quantas aulas concluiu e continue a trilha de onde parou.' },
    { target: '.trail-list', title: 'Escolha uma aula', text: 'A trilha começa pela apresentação e avança para pedidos, agradecimentos e uma conversa completa.' },
  ])
}

function avatarSequence(lesson, name) {
  const spelling = translate(name, 'name')
  return lesson.avatar === 'name' || spelling.state !== 'ready' ? spelling : translate(`Bom dia, meu nome é ${name}`)
}

export function mountLessons(main, loadPlayer, lessonId) {
  let storage
  try { storage = localStorage } catch {}
  recordUseDay(storage)
  const completed = readCompleted(storage)
  const lesson = lessons.find(({ id }) => id === lessonId)
  if (!lesson) return mountOverview(main, completed)

  const index = lessons.indexOf(lesson)
  const next = lessons[index + 1]
  const wasCompleted = completed.has(lesson.id)
  const turns = lesson.dialogue?.map(([speaker, , , steps]) =>
    steps.map(step => ({ ...step, label: `${speaker} · ${step.label}` })))
  const example = turns
    ? turns.flatMap((turn, index) => index ? [{ ...spellingPause, label: 'Troca de turno' }, ...turn] : turn)
    : lesson.sequence ?? avatarSequence(lesson, exampleName).steps
  main.innerHTML = `
    <p class="lesson-back"><a href="${route}">← Voltar à trilha Primeiro encontro</a></p>
    <div class="page-heading">
      <p class="eyebrow">Aula ${index + 1} de ${lessons.length}</p>
      <h1>${lesson.title}</h1>
      <p>${lesson.summary}</p>
      <button class="button tour-trigger" type="button" data-start-tour>Como usar esta aula</button>
    </div>
    ${panelPicker('Etapas da aula', [['demonstracao', 'Demonstração', 'lesson-demo'], ['atividade', 'Atividade', 'lesson-activity'], ['ensaio', 'Ensaio', 'lesson-rehearsal']])}
    <div class="split-layout trail-lesson">
      <div class="stack" id="lesson-demo" data-compact-panel="demonstracao">
        ${playerMarkup('Demonstração em Libras', {
          hideSteps: lesson.avatar === 'name',
          picker: turns ? `<div class="toolbar panel-toolbar trail-turns" aria-label="Falas da conversa">
            <button class="button" type="button" data-trail-turn="all" aria-pressed="true">Conversa completa</button>
            ${lesson.dialogue.map(([speaker, label], index) =>
              `<button class="button" type="button" data-trail-turn="${index}" aria-pressed="false">${speaker} · ${label}</button>`).join('')}
          </div>` : '',
        })}
        <p class="muted trail-watch">${lesson.watch} As animações estão em revisão linguística.</p>
        <button class="button primary compact-action" type="button" data-go-activity>Fazer atividade</button>
      </div>
      <div class="stack">
        <section class="panel content-panel" id="lesson-activity" data-compact-panel="atividade">
          <h2>Confira sua compreensão</h2>
          ${lesson.questions.map(({ prompt, options }, question) => `
            <form class="practice-activity trail-question" data-question="${question}">
              <fieldset>
                <legend>${prompt}</legend>
                ${options.map((option, choice) => `<label class="check-label">
                  <input type="radio" name="answer" value="${choice}" required> ${option}
                </label>`).join('')}
              </fieldset>
              <button class="button" type="submit">Conferir resposta</button>
              <p class="inline-status" role="status" tabindex="-1" hidden></p>
            </form>`).join('')}
          <button class="button primary compact-action" type="button" data-go-rehearsal hidden>Ir ao ensaio</button>
        </section>
        <section class="panel content-panel" id="lesson-rehearsal" data-compact-panel="ensaio" data-rehearsal hidden>
          <h2>Ensaie no seu ritmo</h2>
          <p>${lesson.rehearse}</p>
          ${lesson.dialogue ? `<ol class="trail-dialogue">
            ${lesson.dialogue.map(([speaker, , line]) => `<li><strong>Pessoa ${speaker}</strong><span>${line}</span></li>`).join('')}
          </ol>` : ''}
          ${lesson.avatar ? `
            <form class="stack trail-name" data-rehearsal-name>
              <div>
                <label class="field-label" for="lesson-name">Nome para ensaiar</label>
                <input id="lesson-name" name="name" type="text" maxlength="60" autocomplete="off" required>
              </div>
              <div class="toolbar">
                <button class="button" type="submit">Reproduzir com esse nome</button>
                <button class="button" type="button" data-lesson-example>Rever exemplo</button>
              </div>
              <p class="inline-status" role="status" hidden></p>
            </form>` : ''}
          <div class="toolbar trail-finish">
            <button class="button primary" type="button" data-finish-lesson${wasCompleted ? ' hidden' : ''}>Concluir aula após ensaiar</button>
            <a class="button primary" data-next-lesson href="${next ? lessonLink(next) : route}"${wasCompleted ? '' : ' hidden'}>${next ? 'Próxima aula' : 'Voltar à trilha'}</a>
            <p class="trail-done" role="status" data-lesson-done${wasCompleted ? '' : ' hidden'}>${wasCompleted ? 'Aula concluída' : ''}</p>
          </div>
        </section>
      </div>
    </div>`

  const player = mountPlayerControls(main, loadPlayer)
  player.setSequence(example)
  const tabs = mountCompactPanels(main, key => { if (tabs.compact && key !== 'demonstracao') player.pause() })
  const disposeTour = mountGuidedTour(main, [
    { target: '.compact-picker', title: 'Explore as etapas', text: 'A aula tem demonstração pelo avatar, atividade de compreensão e ensaio. Em telas menores, use estas abas para alternar.', activate: () => tabs.select('demonstracao') },
    { target: '#lesson-demo', title: 'Observe o avatar', text: 'Acompanhe a sequência em Libras e use os controles do boneco para rever os sinais.', activate: () => tabs.select('demonstracao') },
    { target: '#lesson-activity', title: 'Confira e ensaie', text: 'Responda às perguntas. Depois de acertar, a etapa Ensaio fica disponível para praticar com o avatar e concluir a aula.', activate: () => tabs.select('atividade') },
  ])
  const turnButtons = main.querySelectorAll('[data-trail-turn]')
  for (const button of turnButtons) {
    button.addEventListener('click', () => {
      for (const control of turnButtons) control.setAttribute('aria-pressed', String(control === button))
      player.setSequence(turns[button.dataset.trailTurn] ?? example, true)
    })
  }

  const rehearsal = main.querySelector('[data-rehearsal]')
  const rehearsalTab = main.querySelector('[data-compact-tab="ensaio"]')
  const goRehearsal = main.querySelector('[data-go-rehearsal]')
  main.querySelector('[data-go-activity]').addEventListener('click', () => tabs.select('atividade', { focus: true }))
  goRehearsal.addEventListener('click', () => tabs.select('ensaio', { focus: true }))
  const correctAnswers = new Set()
  rehearsal.hidden = !wasCompleted
  rehearsalTab.disabled = !wasCompleted
  goRehearsal.hidden = !wasCompleted
  for (const form of main.querySelectorAll('[data-question]')) {
    const questionIndex = Number(form.dataset.question)
    const question = lesson.questions[questionIndex]
    const status = form.querySelector('[role="status"]')
    form.addEventListener('submit', event => {
      event.preventDefault()
      const answer = new FormData(form).get('answer')
      if (answer === null) return
      const correct = Number(answer) === question.correct
      status.hidden = false
      status.dataset.state = correct ? 'accepted' : 'inconclusive'
      status.textContent = correct ? question.explanation : question.retry ?? 'Pense no que acabou de acontecer na conversa e tente outra resposta.'
      if (!correct) return
      correctAnswers.add(questionIndex)
      form.querySelector('fieldset').disabled = true
      form.querySelector('button').hidden = true
      rehearsal.hidden = !wasCompleted && correctAnswers.size !== lesson.questions.length
      rehearsalTab.disabled = rehearsal.hidden
      goRehearsal.hidden = rehearsal.hidden
      status.focus()
    })
  }

  const nameForm = main.querySelector('[data-rehearsal-name]')
  if (nameForm) {
    const status = nameForm.querySelector('[role="status"]')
    nameForm.addEventListener('submit', event => {
      event.preventDefault()
      const result = avatarSequence(lesson, nameForm.elements.name.value)
      status.hidden = false
      status.dataset.state = result.state
      status.textContent = result.state === 'ready' ? 'Demonstração carregada no avatar.' : result.message
      if (result.state === 'ready') {
        tabs.select('demonstracao', { focus: true })
        player.setSequence(result.steps, true)
      }
    })
    nameForm.querySelector('[data-lesson-example]').addEventListener('click', () => {
      status.hidden = true
      tabs.select('demonstracao', { focus: true })
      player.setSequence(example, true)
    })
  }

  const finish = main.querySelector('[data-finish-lesson]')
  finish.addEventListener('click', () => {
    const saved = readCompleted(storage)
    saved.add(lesson.id)
    try {
      if (!storage) sessionCompletions.add(lesson.id)
      storage?.setItem(storageKey, JSON.stringify(Object.fromEntries([...saved].map(id => [id, true]))))
    } catch {
      sessionCompletions.add(lesson.id)
    }
    const done = main.querySelector('[data-lesson-done]')
    const nextLink = main.querySelector('[data-next-lesson]')
    done.hidden = false
    done.textContent = 'Aula concluída'
    nextLink.hidden = false
    finish.hidden = true
    nextLink.focus()
  })
  return () => {
    tabs.dispose()
    disposeTour()
    player.dispose()
  }
}
