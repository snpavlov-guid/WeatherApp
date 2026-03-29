import type { WeatherItem } from '@/features/weather-moskva'
import { WeatherTile } from '@/widgets/weather-tile'
import styles from './WeatherLane.module.css'

export interface WeatherLaneProps {
  items: WeatherItem[]
  /** Доп. класс на корневой контейнер полосы (внешние отступы, ширина и т.п.) */
  className?: string
}

export function WeatherLane({ items, className }: WeatherLaneProps) {
  const rootClass = [styles.root, className].filter(Boolean).join(' ')

  return (
    <div className={rootClass} role="list">
      {items.map((item, index) => (
        <div
          key={`${item.date ?? ''}-${item.time ?? ''}-${index}`}
          className={styles.tileWrap}
          role="listitem"
        >
          <WeatherTile item={item} size="medium" />
        </div>
      ))}
    </div>
  )
}
