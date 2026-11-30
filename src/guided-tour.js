export function mountGuidedTour(main, steps) {
  let tour
  let index = 0
  let highlighted
  let previousFocus
  const trigger = main.querySelector('[data-start-tour]')
  if (!trigger) return () => {}

  function close() {
    tour?.remove()
    tour = null
    highlighted?.classList.remove('guide-highlight')
    highlighted = null
    document.removeEventListener('keydown', onKey)
    previousFocus?.focus?.()
  }
  function onKey(event) { if (event.key === 'Escape') close() }
  function render() {
    highlighted?.classList.remove('guide-highlight')
    const step = steps[index]
    step.activate?.()
    highlighted = main.querySelector(step.target)
    highlighted?.classList.add('guide-highlight')
    highlighted?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    tour.innerHTML = `<div class="tour-card" role="dialog" aria-modal="true" aria-labelledby="tour-title"><p class="eyebrow">Como usar · ${index + 1} de ${steps.length}</p><h2 id="tour-title">${step.title}</h2><p>${step.text}</p><div class="toolbar"><button class="button" type="button" data-tour-close>Fechar</button>${index ? '<button class="button" type="button" data-tour-back>Anterior</button>' : ''}<button class="button primary" type="button" data-tour-next>${index === steps.length - 1 ? 'Concluir' : 'Próximo'}</button></div></div>`
    tour.querySelector('[data-tour-close]').addEventListener('click', close)
    tour.querySelector('[data-tour-back]')?.addEventListener('click', () => { index--; render() })
    tour.querySelector('[data-tour-next]').addEventListener('click', () => { if (index === steps.length - 1) close(); else { index++; render() } })
    tour.querySelector('[data-tour-next]').focus()
  }
  trigger.addEventListener('click', () => {
    if (!tour) {
      previousFocus = document.activeElement
      tour = document.createElement('div')
      tour.className = 'tour-layer'
      document.body.append(tour)
      index = 0
      document.addEventListener('keydown', onKey)
    }
    render()
  })
  return close
}
