/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string;
  readonly VITE_SUPABASE_PUBLISHABLE_KEY: string;
  /** Public demo accounts; when unset the login page shows no demo buttons. */
  readonly VITE_DEMO_ADMIN_EMAIL?: string;
  readonly VITE_DEMO_FRONT_DESK_EMAIL?: string;
  readonly VITE_DEMO_PASSWORD?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
