import {next} from '@vercel/functions';
import {authorizationScope} from './config/access-scope.js';

const encoder = new TextEncoder();
const decoder = new TextDecoder();
const cookieName = 'ad_access';

function decodeBase64Url(value) {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - value.length % 4) % 4);
  const binary = atob(base64);
  return Uint8Array.from(binary, char => char.charCodeAt(0));
}

function bytesToHex(bytes) {
  return [...bytes].map(value => value.toString(16).padStart(2, '0')).join('');
}

function getCookie(request) {
  return (request.headers.get('cookie') || '').split(';').map(value => value.trim())
    .find(value => value.startsWith(`${cookieName}=`))?.slice(cookieName.length + 1) || '';
}

async function hasCurrentAccess(request) {
  const location = {
    country: request.headers.get('x-vercel-ip-country'),
    region: request.headers.get('x-vercel-ip-country-region'),
    city: request.headers.get('x-vercel-ip-city'),
  };
  const scope = authorizationScope(location);
  if (!scope) return false;

  const token = getCookie(request);
  const [payload, provided, ...extra] = token.split('.');
  if (!payload || !provided || extra.length) return false;
  try {
    const secret = process.env.ACCESS_SESSION_SECRET || '';
    if (secret.length < 32) return false;
    const key = await crypto.subtle.importKey('raw', encoder.encode(secret), {name: 'HMAC', hash: 'SHA-256'}, false, ['verify']);
    if (!await crypto.subtle.verify('HMAC', key, decodeBase64Url(provided), encoder.encode(payload))) return false;
    const session = JSON.parse(decoder.decode(decodeBase64Url(payload)));
    if (!Number.isInteger(session.exp) || session.exp <= Math.floor(Date.now() / 1000)) return false;
    const digest = await crypto.subtle.digest('SHA-256', encoder.encode(scope));
    return typeof session.geo === 'string' && session.geo === bytesToHex(new Uint8Array(digest));
  } catch { return false; }
}

export default async function middleware(request) {
  if (!await hasCurrentAccess(request)) {
    return Response.json({error: 'Acesso não autorizado.'}, {
      status: 403,
      headers: {'Cache-Control': 'private, no-store, max-age=0', 'CDN-Cache-Control': 'no-store'},
    });
  }
  return next({headers: {'Cache-Control': 'private, no-store, max-age=0', 'CDN-Cache-Control': 'no-store', Vary: 'Cookie'}});
}

export const config = {
  matcher: ['/api/posts', '/api/settings', '/api/links', '/api/links/:path*', '/media/:path*', '/posts.json', '/settings.json'],
};
