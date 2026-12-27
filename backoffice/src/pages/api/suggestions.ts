import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';

interface Suggestion {
  id: number;
  category_id: number;
  r2_key: string;
  file_size: number;
}

export const GET: APIRoute = async ({ url }) => {
  const row = await env.DB.prepare("SELECT r2_key FROM media_suggestions WHERE id = ? AND status = 'pending'")
    .bind(url.searchParams.get('id')).first<{ r2_key: string }>();
  const object = row ? await env.MEDIA_BUCKET.get(row.r2_key) : null;
  if (!object) return new Response('Not found', { status: 404 });
  return new Response(object.body, { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'private, max-age=3600' } });
};

export const POST: APIRoute = async ({ request }) => {
  const body = (await request.json().catch(() => null)) as { action?: string; items?: { id?: number; caption?: string }[] } | null;
  const items = body?.items;
  if (!['accept', 'reject'].includes(body?.action ?? '') || !Array.isArray(items) || !items.length || items.length > 30) {
    return Response.json({ error: 'Richiesta non valida' }, { status: 400 });
  }
  let done = 0;
  for (const item of items) {
    const status = body!.action === 'accept' ? 'accepted' : 'rejected';
    // Claim the row first, so a double tap cannot add the same picture twice.
    const row = await env.DB.prepare("UPDATE media_suggestions SET status = ? WHERE id = ? AND status = 'pending' RETURNING id, category_id, r2_key, file_size")
      .bind(status, Number(item.id)).first<Suggestion>();
    if (!row) continue;
    if (status === 'accepted') {
      await env.DB.prepare("INSERT INTO media (category_id, r2_key, file_name, mime_type, file_size, caption) VALUES (?, ?, ?, 'image/jpeg', ?, ?)")
        .bind(row.category_id, row.r2_key, `proposta-${row.id}.jpg`, row.file_size, String(item.caption ?? '').trim().slice(0, 300) || null).run();
    } else {
      await env.MEDIA_BUCKET.delete(row.r2_key);
    }
    done++;
  }
  return Response.json({ success: true, done });
};
