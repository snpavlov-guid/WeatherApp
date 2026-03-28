import { useEffect } from 'react'
import { useAppDispatch, useAppSelector } from '@/app/store-hooks'
import {
  fetchWeatherMoskva,
  selectWeatherMoskvaData,
  selectWeatherMoskvaError,
  selectWeatherMoskvaStatus,
} from '@/features/weather-moskva'
import styles from './WeatherPage.module.css'

const MOSKVA_FORECAST_DAYS = 3

export function WeatherPage() {
  const dispatch = useAppDispatch()
  const status = useAppSelector(selectWeatherMoskvaStatus)
  const error = useAppSelector(selectWeatherMoskvaError)
  const data = useAppSelector(selectWeatherMoskvaData)

  useEffect(() => {
    void dispatch(fetchWeatherMoskva(MOSKVA_FORECAST_DAYS))
  }, [dispatch])

  return (
    <div className={styles.root}>
      <main className={styles.main}>
        <h1>Погода · Москва</h1>
        {(status === 'idle' || status === 'loading') && (
          <p className={styles.subtitle}>Загрузка…</p>
        )}
        {status === 'failed' && error && (
          <p className={styles.subtitle} role="alert">
            {error}
          </p>
        )}
        {status === 'succeeded' && data && (
          <p className={styles.subtitle}>
            Сейчас:{' '}
            {data.current.temperatureC != null
              ? `${data.current.temperatureC} °C`
              : '—'}
            {data.current.conditionText
              ? ` · ${data.current.conditionText}`
              : ''}
          </p>
        )}
      </main>
    </div>
  )
}