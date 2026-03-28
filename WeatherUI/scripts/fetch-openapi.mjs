import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'

const OUT_NAME = 'WeatherApi-v1.json'

function parseEnvFile(filePath) {
  if (!existsSync(filePath)) return null
  const text = readFileSync(filePath, 'utf8')
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const m = trimmed.match(/^VITE_OPENAPIURL\s*=\s*(.*)$/)
    if (!m) continue
    let v = m[1].trim()
    if (
      (v.startsWith('"') && v.endsWith('"')) ||
      (v.startsWith("'") && v.endsWith("'"))
    ) {
      v = v.slice(1, -1)
    }
    return v || null
  }
  return null
}

function resolveOpenApiUrl() {
  const fromEnv = process.env.VITE_OPENAPIURL?.trim()
  if (fromEnv) return fromEnv
  const cwd = process.cwd()
  return (
    parseEnvFile(resolve(cwd, '.env')) ??
    parseEnvFile(resolve(cwd, 'src', '.env')) ??
    null
  )
}

const url = resolveOpenApiUrl()
if (!url) {
  console.error(
    'Задайте VITE_OPENAPIURL в окружении или в .env / src/.env (как для Vite).',
  )
  process.exit(1)
}

const res = await fetch(url)
if (!res.ok) {
  console.error(`Запрос OpenAPI завершился с HTTP ${res.status}: ${url}`)
  process.exit(1)
}

let body
const ct = res.headers.get('content-type') ?? ''
if (ct.includes('application/json') || url.endsWith('.json')) {
  body = await res.json()
} else {
  const text = await res.text()
  try {
    body = JSON.parse(text)
  } catch {
    console.error('Ответ не является JSON. Content-Type:', ct || '(нет)')
    process.exit(1)
  }
}

const outPath = resolve(process.cwd(), OUT_NAME)
writeFileSync(outPath, `${JSON.stringify(body, null, 2)}\n`, 'utf8')
console.log(`Сохранено: ${outPath}`)
