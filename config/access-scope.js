export function normalizeCity(value) {
  if (typeof value !== 'string') return '';
  let decoded = value;
  try { decoded = decodeURIComponent(value); } catch {}
  return decoded.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/\bmunicipio de\s+/g, '').replace(/\bmun\.?\s+/g, '')
    .replace(/[^a-z0-9]+/g, ' ').trim();
}

export function authorizationScope({country, region, city}) {
  const countryCode = typeof country === 'string' ? country.trim().toUpperCase() : '';
  if (!/^[A-Z]{2}$/.test(countryCode)) return '';
  if (countryCode !== 'BR') return countryCode;
  const state = typeof region === 'string' ? region.trim().toUpperCase() : '';
  if (!/^[A-Z]{2}$/.test(state) || state === 'RJ') return '';
  if (state === 'RS' || state === 'SC') {
    const municipality = normalizeCity(city);
    return municipality ? `BR|${state}|${municipality}` : '';
  }
  return `BR|${state}`;
}
