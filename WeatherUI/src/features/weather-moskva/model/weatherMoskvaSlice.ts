import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { fetchMoskvaWeather } from '../api/moskva-weather-api'
import type { WeatherData } from './types'

export const fetchWeatherMoskva = createAsyncThunk<
  WeatherData,
  number,
  { rejectValue: string }
>('weatherMoskva/fetch', async (days, { rejectWithValue }) => {
  try {
    return await fetchMoskvaWeather(days)
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Unknown error'
    return rejectWithValue(message)
  }
})

type RequestStatus = 'idle' | 'loading' | 'succeeded' | 'failed'

export type WeatherMoskvaState = {
  data: WeatherData | null
  status: RequestStatus
  error: string | null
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
          action.payload ??
          (action.error.message ? String(action.error.message) : 'Request failed')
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
