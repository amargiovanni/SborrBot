import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';

export const PUT: APIRoute = async ({ request }) => {
  if (!env?.DB) return new Response('Server error', { status: 500 });

  let body: any;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  }
  const { id } = body;

  if (!id) return new Response(JSON.stringify({ error: 'id obbligatorio' }), { status: 400 });

  const updates: string[] = [];
  const binds: any[] = [];

  if ('is_active' in body) {
    updates.push('is_active = ?');
    binds.push(body.is_active);
  }
  if ('is_banned' in body) {
    updates.push('is_banned = ?');
    binds.push(body.is_banned);
  }

  if ('ai_enabled' in body) {
    updates.push('ai_enabled = ?');
    binds.push(body.ai_enabled ? 1 : 0);
  }

  if (updates.length === 0) {
    return new Response(JSON.stringify({ error: 'Nessun campo da aggiornare' }), { status: 400 });
  }

  updates.push("updated_at = datetime('now')");
  binds.push(id);

  await env.DB.prepare(
    `UPDATE groups SET ${updates.join(', ')} WHERE id = ?`
  ).bind(...binds).run();

  return Response.json({ success: true });
};
