/** Соответствует components.schemas.WeatherItem в WeatherApi-v1.json */
export interface WeatherItem {
  date?: string
  time?: string
  temperatureC?: number
  temperatureF?: number
  isDay?: boolean
  conditionText?: string | null
  conditionCode?: string | null
  conditionImage?: string | null
}

/** Соответствует components.schemas.WeatherDayItem */
export interface WeatherDayItem {
  day: WeatherItem
  hours?: WeatherItem[] | null
}

/** Соответствует components.schemas.WeatherData */
export interface WeatherData {
  current: WeatherItem
  forecast?: WeatherDayItem[] | null
}
