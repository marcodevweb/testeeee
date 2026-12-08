import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {privateHeaders, verifyRequestAccess} from './access.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let cachedContent;

export function setPrivateResponseHeaders(response) {
  for (const [key, value] of Object.entries(privateHeaders())) response.setHeader(key, value);
}

export function requireAccess(request, response) {
  setPrivateResponseHeaders(response);
  const access = verifyRequestAccess(request);
  if (access.status === 'allowed') return true;
  response.status(access.status === 'unauthorized' ? 401 : access.status === 'unavailable' ? 503 : 403)
    .json({error: 'Acesso não autorizado.'});
  return false;
}

export function privateContent() {
  if (!cachedContent) cachedContent = JSON.parse(fs.readFileSync(path.join(root, 'server', 'private-content.json'), 'utf8'));
  return cachedContent;
}

export function publicTarget(value) {
  if (typeof value !== 'string' || !value.trim()) return '';
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : '';
  } catch { return ''; }
}
