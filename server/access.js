import {createHash, createHmac, timingSafeEqual} from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {classifyLocation, getTrustedLocation} from './geography.js';
import {authorizationScope} from '../config/access-scope.js';

export const ACCESS_COOKIE = 'ad_access';
export const ACCESS_TTL_SECONDS = 20 * 60;
const rateWindows = new Map();

export function accessSecret() {
  const value = process.env.ACCESS_SESSION_SECRET || '';
  if (value.length >= 32) return value;
  try {
    const bundled = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'server', 'private-content.json'), 'utf8')).sessionSecret;
    if (typeof bundled === 'string' && bundled.length >= 32) return bundled;
  } catch {}
  throw new Error('Segredo de sessão indisponível.');
}

function signature(value, secret = accessSecret()) {
  return createHmac('sha256', secret).update(value).digest();
}

export function createAccessToken(location, now = Date.now()) {
  const expiry = Math.floor(now / 1000) + ACCESS_TTL_SECONDS;
  const scope = authorizationScope(location);
  if (!scope) throw new Error('Localização insuficiente para criar sessão.');
  const payload = Buffer.from(JSON.stringify({exp: expiry, geo: createHash('sha256').update(scope).digest('hex')})).toString('base64url');
  return `${payload}.${signature(payload).toString('base64url')}`;
}

export function verifyAccessToken(token, location, now = Date.now()) {
  if (typeof token !== 'string') return false;
  const [payload, provided, ...extra] = token.split('.');
  if (extra.length || !payload || !provided) return false;
  try {
    const expected = signature(payload);
    const actual = Buffer.from(provided, 'base64url');
    const session = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    const scope = authorizationScope(location);
    if (!scope || !Number.isInteger(session.exp) || session.exp <= Math.floor(now / 1000)) return false;
    const expectedGeo = createHash('sha256').update(scope).digest('hex');
    return actual.length === expected.length && timingSafeEqual(actual, expected)
      && typeof session.geo === 'string' && timingSafeEqual(Buffer.from(session.geo), Buffer.from(expectedGeo));
  } catch { return false; }
}

export function cookieToken(request) {
  const source = request.headers.get ? request.headers.get('cookie') : request.headers.cookie;
  const pair = String(source || '').split(';').map(value => value.trim()).find(value => value.startsWith(`${ACCESS_COOKIE}=`));
  return pair ? pair.slice(ACCESS_COOKIE.length + 1) : '';
}

export function sessionCookie(token, {clear = false} = {}) {
  const production = process.env.VERCEL === '1' || process.env.NODE_ENV === 'production';
  return `${ACCESS_COOKIE}=${clear ? '' : token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${clear ? 0 : ACCESS_TTL_SECONDS}${production ? '; Secure' : ''}`;
}

export function checkTrustedLocation(request) {
  return classifyLocation(getTrustedLocation(request));
}

export function verifyRequestAccess(request) {
  const location = getTrustedLocation(request);
  const result = classifyLocation(location);
  if (result.status !== 'allowed') return result;
  if (!verifyAccessToken(cookieToken(request), location)) return {status: 'unauthorized'};
  return result;
}

export function allowAccessCheck(request, now = Date.now()) {
  const ip = request.headers.get ? (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim() : (request.headers['x-forwarded-for'] || 'unknown').split(',')[0].trim();
  const digest = createHmac('sha256', accessSecret()).update(ip || 'unknown').digest('hex');
  const windowMs = 10 * 60 * 1000;
  for (const [key, value] of rateWindows) if (value.startedAt + windowMs <= now) rateWindows.delete(key);
  const current = rateWindows.get(digest);
  if (current && current.startedAt + windowMs > now && current.count >= 60) return false;
  rateWindows.set(digest, current && current.startedAt + windowMs > now ? {...current, count: current.count + 1} : {startedAt: now, count: 1});
  return true;
}

export function privateHeaders() {
  return {'Cache-Control': 'private, no-store, max-age=0', 'CDN-Cache-Control': 'no-store', 'Vercel-CDN-Cache-Control': 'no-store', Vary: 'Cookie'};
}
