export function formatWeatherDateLine(date?: string): string | null {
  if (!date?.trim()) return null
  const d = new Date(`${date.trim()}T12:00:00`)
  if (Number.isNaN(d.getTime())) return null
  const formatted = new Intl.DateTimeFormat('ru-RU', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(d)
  return formatted.replace(/^./u, (ch) => ch.toLocaleUpperCase('ru-RU'))
}

/** HH:mm или HH:mm:ss с бэкенда — в UI только часы и минуты */
export function timeWithoutSeconds(time: string): string {
  const t = time.trim()
  const m = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(t)
  if (m) return `${m[1]}:${m[2]}`
  const parts = t.split(':')
  if (parts.length >= 2) return `${parts[0]}:${parts[1]}`
  return t
}

/** Минуты от полуночи; null если строку не распознать */
export function parseClockToMinutes(time: string): number | null {
  const n = timeWithoutSeconds(time)
  const m = /^(\d{1,2}):(\d{2})$/.exec(n)
  if (!m) return null
  const hh = Number.parseInt(m[1], 10)
  const mm = Number.parseInt(m[2], 10)
  if (hh > 23 || mm > 59) return null
  return hh * 60 + mm
}

/** true, если время слота строго позже опорного (оба в формате HH:mm / HH:mm:ss) */
export function isClockStrictlyAfter(slotTime: string, pivotTime: string): boolean {
  const a = parseClockToMinutes(slotTime)
  const b = parseClockToMinutes(pivotTime)
  if (a === null || b === null) return true
  return a > b
}
