import { getRequiredEnv } from '../../../app/env'
import type { WeatherData } from '../model/types'

type ProblemDetailsBody = {
  status?: unknown
  title?: unknown
  detail?: unknown
}

/** Ошибка API с телом Problem Details (для отображения status/title и detail отдельно). */
export class WeatherServerError extends Error {
  readonly status: number
  readonly title: string
  readonly detail: string

  constructor(status: number, title: string, detail: string) {
    super(detail)
    this.name = 'WeatherServerError'
    this.status = status
    this.title = title
    this.detail = detail
  }
}

function errorFrom500Body(text: string, httpStatus: number): WeatherServerError | Error {
  const fallback = `Ошибка при запросе погоды: HTTP ${httpStatus}`
  const trimmed = text.trim()
  if (!trimmed) return new Error(fallback)
  try {
    const body = JSON.parse(trimmed) as ProblemDetailsBody
    const status = typeof body.status === 'number' ? body.status : httpStatus
    const title = typeof body.title === 'string' ? body.title.trim() : ''
    const detail = typeof body.detail === 'string' ? body.detail.trim() : ''
    if (title || detail) {
      return new WeatherServerError(
        status,
        title || 'Ошибка сервера',
        detail || title || fallback,
      )
    }
    return new Error(fallback)
  } catch {
    return new Error(trimmed)
  }
}

async function ensureOkResponse(res: Response): Promise<void> {
  if (res.ok) return
  const fallback = `Ошибка при запросе погоды: HTTP ${res.status}`
  if (res.status >= 500) {
    let text: string
    try {
      text = await res.text()
    } catch {
      throw new Error(fallback)
    }
    throw errorFrom500Body(text, res.status)
  }
  throw new Error(fallback)
}

function resolveMoskvaUrl(days: number): URL {
  const base = getRequiredEnv('VITE_APIURL')
  const normalized = base.endsWith('/') ? base : `${base}/`
  const url = new URL('weather/moskva', normalized)
  url.searchParams.set('days', String(days))
  return url
}

export async function fetchMoskvaWeather(days: number): Promise<WeatherData> {
  const url = resolveMoskvaUrl(days)
  const res = await fetch(url.toString())
  await ensureOkResponse(res)
  return (await res.json()) as WeatherData
}
