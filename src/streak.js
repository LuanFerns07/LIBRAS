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
  return `<aside class="panel content-panel streak-card" aria-label="Dias de uso"><div><p class="eyebrow">Seu ritmo</p><strong class="streak-count">${streak.current} ${unit}</strong><p>${streak.totalDays} ${streak.totalDays === 1 ? 'dia de uso' : 'dias de uso'} no total · recorde: ${streak.best}</p></div><span class="streak-flame" aria-hidden="true">✦</span></aside>`
}
