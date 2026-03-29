import type { WeatherItem } from '@/features/weather-moskva'
import {
  formatWeatherDateLine,
  timeWithoutSeconds,
} from './weatherTileFormat'
import styles from './WeatherTile.module.css'

export type WeatherTileSize = 'big' | 'medium' | 'small'

export interface WeatherTileProps {
  item: WeatherItem
  comment?: string
  size?: WeatherTileSize
  dimmed?: boolean
}

const SIZE_CLASS: Record<WeatherTileSize, string> = {
  big: styles.sizeBig,
  medium: styles.sizeMedium,
  small: styles.sizeSmall,
}

function buildMetaLine(comment?: string, time?: string): string | null {
  const c = comment?.trim()
  const tRaw = time?.trim()
  const t = tRaw ? timeWithoutSeconds(tRaw) : ''
  if (c && t) return `${c} · ${t}`
  if (c) return c
  if (t) return t
  return null
}

function formatTemperatureC(c?: number): string | null {
  if (c === undefined || c === null || Number.isNaN(c)) return null
  const n = Math.round(c)
  const sign = n > 0 ? '+' : ''
  return `${sign}${n} °C`
}

export function WeatherTile({
  item,
  comment,
  size = 'big',
  dimmed = false,
}: WeatherTileProps) {
  const dateLine = formatWeatherDateLine(item.date)
  const metaLine = buildMetaLine(comment, item.time)
  const tempLine = formatTemperatureC(item.temperatureC)
  const imageSrc = item.conditionImage?.trim() ?? ''

  const rootClass = [
    styles.root,
    SIZE_CLASS[size],
    item.isDay === false ? styles.offDay : '',
    dimmed ? styles.dimmed : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <article className={rootClass} aria-disabled={dimmed || undefined}>
      <div className={styles.top}>
        <div className={styles.textCol}>
          {size === 'big' && dateLine && (
            <p className={styles.dateLine}>{dateLine}</p>
          )}
          {metaLine && <p className={styles.metaLine}>{metaLine}</p>}
        </div>
        <div className={styles.iconWrap}>
          {imageSrc ? (
            <img
              className={styles.icon}
              src={imageSrc}
              alt={item.conditionText ?? ''}
              title={item.conditionText ?? undefined}
            />
          ) : (
            <div className={styles.iconPlaceholder} aria-hidden />
          )}
        </div>
      </div>
      {tempLine && <p className={styles.tempLine}>{tempLine}</p>}
    </article>
  )
}
