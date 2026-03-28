import { configureStore } from '@reduxjs/toolkit'
import { weatherMoskvaReducer } from '@/features/weather-moskva'

export const store = configureStore({
  reducer: {
    weatherMoskva: weatherMoskvaReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
