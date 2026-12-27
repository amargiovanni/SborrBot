import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { deleteSession } from '../../../lib/auth';

export const POST: APIRoute = async ({ cookies, redirect  }) => {
  const token = cookies.get('session')?.value;

  if (token && env?.DB) {
    await deleteSession(env.DB, token);
  }

  cookies.delete('session', { path: '/' });
  return redirect('/login');
};
