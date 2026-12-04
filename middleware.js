import { NextResponse } from 'next/server';
import { checkOwner, denyResponse } from '@/lib/ownerAuth';

// Single-owner access control for every page and API route.
// API route handlers repeat the same check (requireOwner) as a second layer.
export function middleware(req) {
  const result = checkOwner(req.headers);
  if (result !== 'ok') return denyResponse(result);
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static/|_next/image/|favicon\\.ico$).*)'],
};
