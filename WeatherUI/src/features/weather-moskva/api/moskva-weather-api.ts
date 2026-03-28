import type { WeatherData } from '../model/types'

function resolveMoskvaUrl(days: number): URL {
  const base = import.meta.env.VITE_APIURL
  if (!base || typeof base !== 'string') {
    throw new Error('VITE_APIURL is not set')
  }
  const normalized = base.endsWith('/') ? base : `${base}/`
  const url = new URL('weather/moskva', normalized)
  url.searchParams.set('days', String(days))
  return url
}

export async function fetchMoskvaWeather(days: number): Promise<WeatherData> {
  const url = resolveMoskvaUrl(days)
  const res = await fetch(url.toString())
  if (!res.ok) {
    throw new Error(`Ошибка при запросе погоды: HTTP ${res.status}`)
  }
  return (await res.json()) as WeatherData
}
