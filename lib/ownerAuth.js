// Shared owner check used by middleware.js and every API route handler.
// Credentials come from STUDIO_USERNAME / STUDIO_PASSWORD. Missing config
// means "locked" (fail closed), never "open".

function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}

function decodeBasic(header) {
  const match = /^basic\s+(.+)$/i.exec(header || '');
  if (!match) return null;
  try {
    const binary = atob(match[1].trim());
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const text = new TextDecoder().decode(bytes); // UTF-8 passwords
    const sep = text.indexOf(':');
    if (sep < 0) return null;
    return { user: text.slice(0, sep), pass: text.slice(sep + 1) };
  } catch {
    return null;
  }
}

/** @returns {'ok' | 'unconfigured' | 'unauthorized'} */
export function checkOwner(headers) {
  const expectedUser = process.env.STUDIO_USERNAME;
  const expectedPass = process.env.STUDIO_PASSWORD;
  if (!expectedUser || !expectedPass) return 'unconfigured';

  const creds = decodeBasic(headers.get('authorization'));
  if (!creds) return 'unauthorized';

  const userOk = safeEqual(creds.user, expectedUser);
  const passOk = safeEqual(creds.pass, expectedPass);
  return userOk && passOk ? 'ok' : 'unauthorized';
}

export function denyResponse(result) {
  if (result === 'unconfigured') {
    return new Response('Studio is locked: STUDIO_USERNAME and STUDIO_PASSWORD are not configured.', {
      status: 503,
    });
  }
  return new Response('Authentication required', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="Clabstream AI Studio", charset="UTF-8"' },
  });
}

/** For route handlers: returns a Response to send back, or null when allowed. */
export function requireOwner(req) {
  const result = checkOwner(req.headers);
  return result === 'ok' ? null : denyResponse(result);
}
