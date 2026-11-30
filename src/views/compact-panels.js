export const compactLayout = '(max-width: 52rem), (hover: none) and (max-height: 36rem)'

export function panelPicker(label, tabs) {
  return `<div class="compact-picker" role="group" aria-label="${label}">
    ${tabs.map(([key, title, id], index) => `
      <button type="button" data-compact-tab="${key}" aria-controls="${id}" aria-pressed="${index === 0}">${title}</button>`).join('')}
  </div>`
}

export function mountCompactPanels(area, onChange) {
  const buttons = [...area.querySelectorAll('[data-compact-tab]')]
  const panels = [...area.querySelectorAll('[data-compact-panel]')]
  const media = matchMedia(compactLayout)
  let active = buttons[0].dataset.compactTab

  for (const button of buttons) button.addEventListener('click', () => select(button.dataset.compactTab))

  function select(key, { focus = false } = {}) {
    const previous = active
    active = key
    for (const panel of panels) panel.toggleAttribute('data-panel-active', panel.dataset.compactPanel === key)
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.compactTab === key))
    if (!media.matches) return
    if (previous !== active) onChange?.(active)
    if (focus) buttons.find(button => button.dataset.compactTab === key)?.focus()
  }

  select(active)
  const onResize = () => onChange?.(active)
  if (onChange) media.addEventListener('change', onResize)
  return {
    select,
    get active() { return active },
    get compact() { return media.matches },
    dispose() { media.removeEventListener('change', onResize) },
  }
}
