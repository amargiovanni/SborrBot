export interface Env {
  BOT_TOKEN: string;
  BOT_SECRET: string;
  OPENWEATHERMAP_API_KEY: string;
  DB: D1Database;
  AI?: import('./services/ai').AiBinding;
  MEDIA_BUCKET: R2Bucket;
}
