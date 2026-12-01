const key = 'librasia:streak:v1'

function browserStorage() {
  try { return globalThis.localStorage } catch { return undefined }
}

function dayStamp(date) {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
}

export function readStreak(storage = browserStorage()) {
  try {
    const value = JSON.parse(storage?.getItem(key))
    if (!value || !Number.isInteger(value.current) || !Number.isInteger(value.best) || !Number.isInteger(value.totalDays) || typeof value.lastActive !== 'string') return { current: 0, best: 0, totalDays: 0, lastActive: '' }
    return value
  } catch { return { current: 0, best: 0, totalDays: 0, lastActive: '' } }
}

export function recordUseDay(storage = browserStorage(), today = new Date()) {
  const previous = readStreak(storage)
  const stamp = dayStamp(today)
  const last = previous.lastActive ? dayStamp(new Date(`${previous.lastActive}T00:00:00`)) : 0
  const todayString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  if (last === stamp) return previous
  const current = last && stamp - last === 86400000 ? previous.current + 1 : 1
  const value = { current, best: Math.max(previous.best, current), totalDays: previous.totalDays + 1, lastActive: todayString }
  try { storage?.setItem(key, JSON.stringify(value)) } catch {}
  return value
}

export function streakMarkup(streak) {
  const unit = streak.current === 1 ? 'dia seguido' : 'dias seguidos'
  // Semana em pontos, como nos apps de hábito: os últimos dias seguidos ficam preenchidos.
  const filled = Math.min(streak.current, 7)
  const week = Array.from({ length: 7 }, (_, index) => `<i${index >= 7 - filled ? ' data-on' : ''}></i>`).join('')
  return `<aside class="streak-card" aria-label="Dias de uso"><strong class="streak-count"><span class="streak-number">${streak.current}</span> <span class="streak-unit">${unit}</span></strong><span class="streak-week" aria-hidden="true">${week}</span><p>${streak.totalDays} ${streak.totalDays === 1 ? 'dia de uso' : 'dias de uso'} no total · recorde: ${streak.best}</p></aside>`
}
