/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string
  /** "true" mostra o banco de teste da Pluggy no widget (só no desenvolvimento) */
  readonly VITE_PLUGGY_SANDBOX?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
