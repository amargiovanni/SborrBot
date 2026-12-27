declare namespace Cloudflare {
  interface Env {
    DB: D1Database;
    MEDIA_BUCKET: R2Bucket;
    BOT_TOKEN: string;
    BOT_SECRET: string;
    OPENWEATHERMAP_API_KEY: string;
    TEST_MIGRATIONS: import('@cloudflare/vitest-plugin').D1Migration[];
  }
}
