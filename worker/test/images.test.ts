import { env } from 'cloudflare:workers';
import { describe, it, expect, vi } from 'vitest';
import { processImageSuggestions, THEMES } from '../src/services/images';

describe('picture suggestions', () => {
  it('parks one picture for approval and stops at the daily allowance', async () => {
    const run = vi.fn().mockResolvedValue({ image: 'aGVsbG8=' });
    await env.DB.prepare("UPDATE bot_config SET value = '1' WHERE key = 'images_per_day'").run();
    await processImageSuggestions({ ...env, AI: { run } });
    await processImageSuggestions({ ...env, AI: { run } });
    expect(run).toHaveBeenCalledTimes(1);
    const row = await env.DB
      .prepare('SELECT s.status, s.r2_key, c.slug FROM media_suggestions s JOIN categories c ON c.id = s.category_id')
      .first<{ status: string; r2_key: string; slug: string }>();
    expect(row!.status).toBe('pending');
    expect(row!.slug in THEMES).toBe(true);
    expect(await (await env.MEDIA_BUCKET.get(row!.r2_key))!.text()).toBe('hello');
  });
});
