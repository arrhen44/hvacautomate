/// <reference path="../.astro/types.d.ts" />

interface ImportMetaEnv {
  readonly JWT_SECRET: string;
  readonly STRIPE_SECRET_KEY: string;
  readonly RESEND_API_KEY: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
