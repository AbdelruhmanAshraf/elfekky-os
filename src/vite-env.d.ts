/// <reference types="vite/client" />

/**
 * Only non-secret values may appear here. A `VITE_` prefix means Vite inlines the
 * value into the client bundle, so the Notion token is deliberately absent — it
 * is read by Rust from `.env` and never crosses into the frontend.
 */
interface ImportMetaEnv {
  readonly VITE_USE_MOCK?: string;
  readonly VITE_NOTION_ACTIONS_DATA_SOURCE_ID?: string;
  readonly VITE_NOTION_PROJECTS_DATA_SOURCE_ID?: string;
  readonly VITE_SPRINT_START?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
