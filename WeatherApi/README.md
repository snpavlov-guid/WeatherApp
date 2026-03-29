# WeatherApi

## Назначение приложения

**WeatherApi** — это ASP.NET Core веб-API, которое отдаёт клиентам сводку погоды и прогноз по городу. Данные не хранятся в приложении: оно обращается к внешнему HTTP API **WeatherAPI.com**, преобразует ответ в собственную модель и отдаёт результат в JSON.

Доступные конечные точки:

- `GET /api/v1/weather/{city}` — погода и прогноз для указанного города (или запроса геокодера в терминах WeatherAPI.com); параметр запроса `days` — число дней прогноза (1–14).
- `GET /api/v1/weather/moskva` — то же для Москвы (`Moscow` у поставщика); параметр `days` — 1–14.

В среде **Development** доступны Swagger UI и OpenAPI-документ (`/openapi/v1.json`). Логирование настроено через **Serilog** (консоль, уровни из конфигурации).

## Описание сервиса WeatherAPI.com

[WeatherAPI.com](https://www.weatherapi.com/) — коммерческий сервис погоды и геокодирования. Регистрация выдаёт **API key**; лимиты запросов и доступные функции зависят от тарифа.

В этом решении используется метод **Forecast** (`forecast.json`): текущие условия и прогноз на заданное число дней. Базовый URL и ключ задаются в конфигурации приложения (секция `WeatherApiSettings`: `Url`, `Key`). Без действительного ключа вызовы к внешнему API невозможны.

### Примеры ключей сервиса

fa8b3df74d4042b9aa7135114252304
4e16aaba3a4b4d21a99175005262503

### Примеры вызова сервиса

http://api.weatherapi.com/v1/current.json?key=fa8b3df74d4042b9aa7135114252304&amp;q=LAT,LON
http://api.weatherapi.com/v1/forecast.json?key=fa8b3df74d4042b9aa7135114252304&amp;q=LAT,LON&amp;days=3

## Состав проекта

| Элемент | Назначение |
|--------|------------|
| `WeatherApi/` | Исходный код веб-приложения (.NET 9) |
| `WeatherApiTest/` | Модульные и интеграционные тесты (NUnit) |
| `Docker/Dockerfile` | Многостадийная сборка образа (SDK → ASP.NET Runtime) |
| `DockerCompose/weatherapi.yml` | Docker Compose: сборка образа, порты, переменные окружения |
| `.dockerignore` | Исключения контекста сборки (`bin/`, `obj/`, `.vs/`) |
| `WeatherApi.sln` | Файл решения Visual Studio / `dotnet` |

## Проект WeatherApi

- **Платформа:** .NET 9, минимальный API и `WebApplication`.
- **Конфигурация:** `appsettings.json`, переменные окружения (в т.ч. `WeatherApiSettings__Url`, `WeatherApiSettings__Key`).
- **Основные части:** регистрация сервисов и `HttpClient` (`Configuration/ApplicationConfig.cs`), `WeatherService` и маппинг JSON (`Services/`), модели (`Models/`), карта маршрутов (`Api/WeatherApiMethods.cs`), обработка ошибок API (`ApiExceptionHandler`).

Запуск из каталога `WeatherApi/WeatherApi`:

```bash
dotnet run
```


## Проект тестов WeatherApiTest

- **Фреймворк:** NUnit, `Microsoft.NET.Test.Sdk`.
- **Связь с приложением:** ссылка на проект `WeatherApi`.
- **Конфигурация тестов:** `appsettings.json` / `appsettings.Development.json` (копируются в выходной каталог). Часть тестов обращается к реальному WeatherAPI.com; если не заданы `Url` и `Key`, такие тесты помечаются как пропущенные (`Assert.Ignore`).

Запуск тестов из каталога `WeatherApi`:

```bash
dotnet test
```

## Сборка и запуск приложения в Docker

Контекст сборки Docker — каталог **`WeatherApi`** (родительский для `Docker/` и `WeatherApi/` с проектом).

**Сборка образа вручную:**

```bash
docker build -f Docker/Dockerfile . -t weatherapi:local
```

**Запуск контейнера:**

```bash
docker run --rm -p 8080:8080 weatherapi:local
```

Приложение в образе слушает порт **8080** (`ASPNETCORE_URLS`). Переменные `WeatherApiSettings__Url` и `WeatherApiSettings__Key` можно задать в Dockerfile, при `docker run -e` или в Compose — они переопределяют значения из `appsettings.json`.

**Docker Compose** (файл `DockerCompose/weatherapi.yml`), из каталога `WeatherApi/DockerCompose`, запуск из каталога WeatherApi:

```bash
docker compose -f DockerCompose/weatherapi.yml build
docker compose -f DockerCompose/weatherapi.yml up
docker compose -f DockerCompose/weatherapi.yml up --build
```

В `weatherapi.yml` заданы проброс порта хоста на контейнерный **8080** и переменные окружения для WeatherAPI.com. После `up` API доступно на `http://localhost:<порт_из_compose>/` (конкретный порт смотрите в секции `ports` файла).
