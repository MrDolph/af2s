import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { NextRequest } from 'next/server';
import { instructorAuthenticated } from '@/lib/auth/instructor';
import { MINITAB_ADMIN_COOKIE } from '@/lib/utils/minitabAuth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const headers = {
  'Cache-Control': 'private, no-store, max-age=0',
  'X-Robots-Tag': 'noindex, nofollow',
  'X-Content-Type-Options': 'nosniff',
  'Content-Security-Policy': "frame-ancestors 'self'",
  'Vary': 'Cookie',
};
const types: Record<string, string> = {
  'index.html': 'text/html; charset=utf-8',
  'style.css': 'text/css; charset=utf-8',
  'app.js': 'text/javascript; charset=utf-8',
  'data.js': 'text/javascript; charset=utf-8',
  'notebook.js': 'text/javascript; charset=utf-8',
  'session.js': 'text/javascript; charset=utf-8',
};

export async function GET(request: NextRequest, context: { params: Promise<{ asset: string }> }) {
  if (!await instructorAuthenticated(request.cookies.get(MINITAB_ADMIN_COOKIE)?.value)) {
    return new Response(null, { status: 401, headers });
  }
  const { asset } = await context.params;
  if (asset === 'session.json') return Response.json({ authenticated: true }, { headers });
  if (!Object.hasOwn(types, asset)) return new Response(null, { status: 404, headers });
  try {
    const content = await readFile(path.join(process.cwd(), 'src/private/quantum-practice', asset), 'utf8');
    return new Response(content, { headers: { ...headers, 'Content-Type': types[asset] } });
  } catch {
    // Missing deployment files must never fall back to an unprotected static copy.
    return new Response(null, { status: 404, headers });
  }
}
