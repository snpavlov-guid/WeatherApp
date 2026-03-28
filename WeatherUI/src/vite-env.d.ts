/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APIURL: string
  readonly VITE_OPENAPIURL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
