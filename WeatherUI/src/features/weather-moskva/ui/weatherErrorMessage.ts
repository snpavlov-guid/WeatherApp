/** Показываем пользователю понятный текст вместо сырых сообщений fetch/сети. */
export function toRuWeatherError(raw: string): string {
  const t = raw.trim()
  if (!t) {
    return 'Не удалось загрузить данные о погоде.'
  }
  const lower = t.toLowerCase()

  if (lower.includes('failed to fetch')) {
    return 'Не удалось получить ответ сервера. Проверьте сеть и что API запущен (адрес VITE_APIURL).'
  }
  if (lower.includes('networkerror') || lower.includes('load failed')) {
    return 'Ошибка сети. Проверьте подключение к интернету.'
  }
  if (lower === 'unknown error') {
    return 'Неизвестная ошибка.'
  }
  if (lower === 'request failed') {
    return 'Запрос не выполнен.'
  }
  if (lower.includes('aborterror') || lower === 'the user aborted a request.') {
    return 'Запрос был отменён.'
  }
  if (/vite_apiurl is not set/i.test(t)) {
    return 'Не задан адрес API в переменной VITE_APIURL.'
  }

  if (/[а-яё]/i.test(t)) {
    return t
  }

  return t
}
