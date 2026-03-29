import type { WeatherMoskvaError } from '../model/weatherMoskvaSlice'
import { toRuWeatherError } from './weatherErrorMessage'
import styles from './WeatherError.module.css'

function isServerError(
  e: WeatherMoskvaError,
): e is Extract<WeatherMoskvaError, { kind: 'server' }> {
  return typeof e === 'object' && e !== null && e.kind === 'server'
}

export type WeatherErrorProps = {
  error: WeatherMoskvaError
  onRetry: () => void
}

export function WeatherError({ error, onRetry }: WeatherErrorProps) {
  if (isServerError(error)) {
    const headline = `${error.status} ${error.title}`.trim()
    return (
      <>
        <div className={styles.errorBlock} role="alert">
          <p className={styles.errorLinePrimary}>{headline}</p>
          <p className={styles.errorText}>{toRuWeatherError(error.detail)}</p>
        </div>
        <button
          type="button"
          className={styles.retryButton}
          onClick={onRetry}
        >
          Повторить
        </button>
      </>
    )
  }

  return (
    <>
      <p className={styles.errorText} role="alert">
        {toRuWeatherError(error)}
      </p>
      <button
        type="button"
        className={styles.retryButton}
        onClick={onRetry}
      >
        Повторить
      </button>
    </>
  )
}
