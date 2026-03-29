import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAppDispatch, useAppSelector } from '@/app/store-hooks'
import { WeatherTile } from '@/widgets/weather-tile'
import {
  fetchWeatherMoskva,
  selectWeatherMoskvaData,
  selectWeatherMoskvaError,
  selectWeatherMoskvaStatus,
} from '../model/weatherMoskvaSlice'
import type { WeatherItem } from '../model/types'
import { WeatherDayForecast } from './WeatherDayForecast'
import { WeatherError } from './WeatherError'
import styles from './WeatherForecast.module.css'

type ForecastRange = 1 | 2 | 3

/** Разница в календарных днях: forecastDate минус currentDate */
function dayDiffCalendar(
  currentDate: string | undefined,
  forecastDate: string | undefined,
): number | null {
  if (!currentDate?.trim() || !forecastDate?.trim()) return null
  const cur = new Date(`${currentDate.trim()}T12:00:00`).getTime()
  const fore = new Date(`${forecastDate.trim()}T12:00:00`).getTime()
  if (Number.isNaN(cur) || Number.isNaN(fore)) return null
  return Math.round((fore - cur) / 86400000)
}

function getForecastDayProps(
  current: WeatherItem | undefined,
  dayDate: string | undefined,
): {
  comment?: string
  isToday: boolean
  currentTime?: string
} {
  const diff = dayDiffCalendar(current?.date, dayDate)
  if (diff === null) {
    return { isToday: false }
  }
  const isToday = diff === 0
  let comment: string | undefined
  if (diff === 0) comment = 'Сегодня'
  else if (diff === 1) comment = 'Завтра'
  else if (diff === 2) comment = 'Послезавтра'
  return {
    comment,
    isToday,
    currentTime: isToday ? current?.time : undefined,
  }
}

const RANGE_OPTIONS: { days: ForecastRange; label: string }[] = [
  { days: 1, label: 'Сегодня' },
  { days: 2, label: 'Сегодня и завтра' },
  { days: 3, label: 'Ближайшие дни' },
]

export function WeatherForecast() {
  const dispatch = useAppDispatch()
  const status = useAppSelector(selectWeatherMoskvaStatus)
  const error = useAppSelector(selectWeatherMoskvaError)
  const data = useAppSelector(selectWeatherMoskvaData)

  const [forecastDays, setForecastDays] = useState<ForecastRange>(1)

  useEffect(() => {
    void dispatch(fetchWeatherMoskva(1))
  }, [dispatch])

  const selectRange = useCallback(
    (days: ForecastRange) => {
      setForecastDays(days)
      void dispatch(fetchWeatherMoskva(days))
    },
    [dispatch],
  )

  const retry = useCallback(() => {
    void dispatch(fetchWeatherMoskva(forecastDays))
  }, [dispatch, forecastDays])

  const loading = status === 'idle' || status === 'loading'
  const failed = status === 'failed'
  const succeeded = status === 'succeeded'

  const sortedForecast = useMemo(
    () =>
      [...(data?.forecast ?? [])].sort((a, b) =>
        (a.day.date ?? '').localeCompare(b.day.date ?? ''),
      ),
    [data?.forecast],
  )

  return (
    <div className={styles.forecastRoot}>
      <div className={styles.controlRow}>
        <div className={styles.tileColumn}>
          {data?.current ? (
            <div className={styles.tileStretch}>
              <WeatherTile
                item={data.current}
                comment="Сейчас"
                size="big"
                dimmed={status === 'loading'}
              />
            </div>
          ) : (
            <div className={styles.tilePlaceholder} aria-hidden />
          )}
        </div>
        <div className={styles.actionsColumn}>
          {RANGE_OPTIONS.map(({ days, label }) => (
            <button
              key={days}
              type="button"
              className={`${styles.rangeButton}${forecastDays === days ? ` ${styles.rangeButtonActive}` : ''}`}
              aria-pressed={forecastDays === days}
              onClick={() => selectRange(days)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div
        className={`${styles.panel}${loading ? ` ${styles.panelLoading}` : ''}${failed ? ` ${styles.panelError}` : ''}${succeeded && !loading ? ` ${styles.panelSuccess}` : ''}`}
      >
        {loading && (
          <div
            className={styles.spinner}
            role="status"
            aria-label="Загрузка"
          />
        )}
        {failed && error && (
          <WeatherError error={error} onRetry={retry} />
        )}
        {succeeded && !loading && (
          <div className={styles.dayForecastStack}>
            {sortedForecast.map((dayItem, index) => {
              const dayProps = getForecastDayProps(
                data?.current,
                dayItem.day.date,
              )
              return (
                <WeatherDayForecast
                  key={`${dayItem.day.date ?? 'day'}-${index}`}
                  dayItem={dayItem}
                  comment={dayProps.comment}
                  isToday={dayProps.isToday}
                  currentTime={dayProps.currentTime}
                />
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

