import { WeatherForecast } from '@/features/weather-moskva'
import styles from './WeatherPage.module.css'

export function WeatherPage() {
  return (
    <div className={styles.root}>
      <main className={styles.main}>
        <h1 className={styles.title}>Погода · Москва</h1>
        <WeatherForecast />
      </main>
    </div>
  )
}
