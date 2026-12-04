import { NextResponse } from 'next/server';

// Single-owner access control for every page and API route.
// Set STUDIO_USERNAME and STUDIO_PASSWORD in the deployment's environment
// (and in .env.local for local development). If either is missing, the
// studio refuses all requests instead of running unprotected.

function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}

function unauthorized() {
  return new NextResponse('Authentication required', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="Clabstream AI Studio", charset="UTF-8"' },
  });
}

export function middleware(req) {
  const expectedUser = process.env.STUDIO_USERNAME;
  const expectedPass = process.env.STUDIO_PASSWORD;

  if (!expectedUser || !expectedPass) {
    return new NextResponse('Studio is locked: STUDIO_USERNAME and STUDIO_PASSWORD are not configured.', {
      status: 503,
    });
  }

  const header = req.headers.get('authorization') || '';
  if (!header.startsWith('Basic ')) return unauthorized();

  let decoded = '';
  try {
    decoded = atob(header.slice(6));
  } catch {
    return unauthorized();
  }

  const sep = decoded.indexOf(':');
  if (sep < 0) return unauthorized();
  const user = decoded.slice(0, sep);
  const pass = decoded.slice(sep + 1);

  const userOk = safeEqual(user, expectedUser);
  const passOk = safeEqual(pass, expectedPass);
  if (!(userOk && passOk)) return unauthorized();

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
