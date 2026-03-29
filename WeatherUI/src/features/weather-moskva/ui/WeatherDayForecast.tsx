import { useMemo } from 'react'
import type { WeatherDayItem, WeatherItem } from '../model/types'
import { WeatherLane } from '@/widgets/weather-lane'
import {
  formatWeatherDateLine,
  isClockStrictlyAfter,
} from '@/widgets/weather-tile'
import styles from './WeatherDayForecast.module.css'

export interface WeatherDayForecastProps {
  dayItem: WeatherDayItem
  /** «Сегодня» / «Завтра» / «Послезавтра» при сравнении с текущим днём */
  comment?: string
  /** День совпадает с `WeatherData.current` */
  isToday?: boolean
  /** `WeatherData.current.time` — для сегодня фильтр слотов в полосе */
  currentTime?: string
}

function buildHeadingLine(dateLine: string | null, comment?: string): string {
  const c = comment?.trim()
  const d = dateLine?.trim() || ''
  if (c && d) return `${c} · ${d}`
  if (d) return d
  if (c) return c
  return '—'
}

function filterHoursForTodayLane(
  hours: WeatherDayItem['hours'],
  currentTime: string | undefined,
): WeatherItem[] {
  const list = hours ?? []
  const pivot = currentTime?.trim()
  if (!pivot) return list
  return list.filter((item) => {
    const t = item.time?.trim()
    if (!t) return true
    return isClockStrictlyAfter(t, pivot)
  })
}

export function WeatherDayForecast({
  dayItem,
  comment,
  isToday = false,
  currentTime,
}: WeatherDayForecastProps) {
  const dateLine = formatWeatherDateLine(dayItem.day.date)
  const heading = buildHeadingLine(dateLine, comment)

  const laneItems = useMemo(() => {
    if (!isToday) return dayItem.hours ?? []
    return filterHoursForTodayLane(dayItem.hours, currentTime)
  }, [isToday, dayItem.hours, currentTime])

  return (
    <section className={styles.root} aria-label={heading}>
      <h2 className={styles.heading}>{heading}</h2>
      <WeatherLane className={styles.lane} items={laneItems} />
    </section>
  )
}
