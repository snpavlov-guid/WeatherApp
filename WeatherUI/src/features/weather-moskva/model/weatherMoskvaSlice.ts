import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import {
  fetchMoskvaWeather,
  WeatherServerError,
} from '../api/moskva-weather-api'
import type { WeatherData } from './types'

export type WeatherMoskvaServerErrorPayload = {
  kind: 'server'
  status: number
  title: string
  detail: string
}

export type WeatherMoskvaError = WeatherMoskvaServerErrorPayload | string

export const fetchWeatherMoskva = createAsyncThunk<
  WeatherData,
  number,
  { rejectValue: WeatherMoskvaError }
>('weatherMoskva/fetch', async (days, { rejectWithValue }) => {
  try {
    return await fetchMoskvaWeather(days)
  } catch (e) {
    if (e instanceof WeatherServerError) {
      return rejectWithValue({
        kind: 'server',
        status: e.status,
        title: e.title,
        detail: e.detail,
      })
    }
    const message =
      e instanceof Error ? e.message : 'Неизвестная ошибка'
    return rejectWithValue(message)
  }
})

type RequestStatus = 'idle' | 'loading' | 'succeeded' | 'failed'

export type WeatherMoskvaState = {
  data: WeatherData | null
  status: RequestStatus
  error: WeatherMoskvaError | null
}

const initialState: WeatherMoskvaState = {
  data: null,
  status: 'idle',
  error: null,
}

const weatherMoskvaSlice = createSlice({
  name: 'weatherMoskva',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchWeatherMoskva.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchWeatherMoskva.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.data = action.payload
      })
      .addCase(fetchWeatherMoskva.rejected, (state, action) => {
        state.status = 'failed'
        state.error =
          action.payload !== undefined
            ? action.payload
            : action.error.message
              ? String(action.error.message)
              : 'Запрос не выполнен'
      })
  },
})

export const weatherMoskvaReducer = weatherMoskvaSlice.reducer

type WeatherMoskvaRootState = { weatherMoskva: WeatherMoskvaState }

export const selectWeatherMoskvaState = (state: WeatherMoskvaRootState) =>
  state.weatherMoskva

export const selectWeatherMoskvaData = (state: WeatherMoskvaRootState) =>
  state.weatherMoskva.data

export const selectWeatherMoskvaStatus = (state: WeatherMoskvaRootState) =>
  state.weatherMoskva.status

export const selectWeatherMoskvaError = (state: WeatherMoskvaRootState) =>
  state.weatherMoskva.error
