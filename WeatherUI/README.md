# WeatherUI

## Назначение

Веб-клиент для просмотра прогноза погоды (модель «Москва»): загрузка данных с REST API бэкенда, отображение текущих условий и прогноза по дням. Интерфейс на русском языке.

## Состав

| Область | Содержимое |
|--------|------------|
| **Стек** | React 19, TypeScript, Vite 8, Redux Toolkit, react-redux |
| **`src/app`** | Корневое приложение: `App`, провайдер стора, глобальные стили, разрешение переменных среды (`env.ts`) — в т.ч. runtime из `window.app.env` |
| **`src/pages/WeatherPage`** | Страница с виджетами погоды |
| **`src/features/weather-moskva`** | Фича: slice, типы, API-клиент (`weather/moskva`), UI прогноза и ошибок |
| **`src/widgets`** | Переиспользуемые виджеты: плитка, «полоса» погоды |
| **`public/env-config.js`** | Заглушка для dev; в Docker при старте контейнера перезаписывается скриптом из `docker/app-env.sh` |
| **`docker/`** | Dockerfile, nginx, генерация runtime-конфига для браузера |
| **`docker_compose/`** | Compose-файл для сборки образа и запуска контейнера |

**Переменные среды (префикс `VITE_`):**

- `VITE_APIURL` — базовый URL REST API (обязателен для запросов погоды), например `http://localhost:7701/api/v1/`.
- `VITE_OPENAPIURL` — URL спецификации OpenAPI (для скрипта `npm run openapi:fetch`, не обязателен для работы UI в браузере).

Локально их удобно задавать в `src/.env` (как принято для Vite). В Docker значения передаются в контейнер и попадают в `env-config.js`; в коде приоритет у runtime-значений из `window.app.env`, затем `import.meta.env`.

## Сборка

Требуется Node.js с поддержкой текущих версий зависимостей (см. `package.json`).

```bash
npm ci
npm run build
```

Артефакт — каталог `dist/`. Перед сборкой задайте `VITE_APIURL` (и при необходимости `VITE_OPENAPIURL`) в окружении или в `src/.env`.

Полезные команды:

- `npm run dev` — режим разработки (Vite).
- `npm run preview` — локальный просмотр production-сборки.
- `npm run lint` — ESLint.
- `npm run openapi:fetch` — загрузка OpenAPI по `VITE_OPENAPIURL`.

## Сборка в Dockerе

Образ: многостадийная сборка (`docker/Dockerfile`) — Node для `npm ci` и `npm run build`, затем nginx для раздачи статики из `dist`. При **старте** контейнера скрипт `/docker-entrypoint.d/40-app-env.sh` собирает из переменных окружения контейнера все `VITE_*` и записывает `/usr/share/nginx/html/env-config.js`, чтобы браузер получал актуальные URL без пересборки образа.

Из каталога `docker_compose/`:

```bash
docker compose -f weatherui-docker-compose.yml build
docker compose -f weatherui-docker-compose.yml up -d
```

Из каталога `WeatherUI`:

```bash
docker compose -f docker_compose/weatherui-docker-compose.yml up --build
```

По умолчанию UI доступен на порту **31022** (маппинг на 80 в контейнере). Параметры API задаются в секции `environment` compose-файла или через `.env` рядом с compose (подстановка `${VARIABLE}`).

