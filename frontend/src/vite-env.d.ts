/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_JSON_RPC_URL: string
  readonly VITE_CHAIN_ID: string
  readonly VITE_VAULT_ADDRESS: string
  readonly VITE_MOCK_INIT_ADDRESS: string
  readonly VITE_FLINIT_ADDRESS: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
