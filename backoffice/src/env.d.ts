/// <reference types="astro/client" />
/// <reference types="@cloudflare/workers-types" />

declare module 'cloudflare:workers' {
  export const env: {
    DB: D1Database;
    MEDIA_BUCKET: R2Bucket;
    LOGIN_LIMITER: { limit(options: { key: string }): Promise<{ success: boolean }> };
    ADMIN_USERNAME?: string;
    ADMIN_PASSWORD?: string;
    TURNSTILE_SECRET_KEY?: string;
    TURNSTILE_SITE_KEY?: string;
  };
}
