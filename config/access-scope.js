export function normalizeCity(value) {
  if (typeof value !== 'string') return '';
  let decoded = value;
  try { decoded = decodeURIComponent(value); } catch {}
  return decoded.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/\bmunicipio de\s+/g, '').replace(/\bmun\.?\s+/g, '')
    .replace(/[^a-z0-9]+/g, ' ').trim();
}

export function authorizationScope() {
  return 'all-visitors';
}
