import MUNICIPALITIES from '../config/municipalities-ddd.json' with {type: 'json'};
import {normalizeCity} from '../config/access-scope.js';

export const TARGET_DDDS = new Set(['21', '22', '24', '51', '55', '48']);

export const normalizeMunicipality = normalizeCity;

const municipalIndex = new Map(MUNICIPALITIES.map(item => [`${item.uf}:${normalizeMunicipality(item.municipio)}`, item]));

export function classifyLocation({ country, region, city }) {
  const countryCode = typeof country === 'string' ? country.trim().toUpperCase() : '';
  if (!/^[A-Z]{2}$/.test(countryCode)) return { status: 'unavailable' };
  if (countryCode !== 'BR') return { status: 'allowed' };

  const state = typeof region === 'string' ? region.trim().toUpperCase() : '';
  if (!/^[A-Z]{2}$/.test(state)) return { status: 'unavailable' };
  if (state === 'RJ') return { status: 'blocked' };
  if (state !== 'RS' && state !== 'SC') return { status: 'allowed' };

  const key = `${state}:${normalizeMunicipality(city)}`;
  const municipality = municipalIndex.get(key);
  if (!municipality) return { status: 'unavailable' };
  return { status: TARGET_DDDS.has(municipality.ddd) ? 'blocked' : 'allowed', municipality };
}

export function getTrustedLocation(request) {
  const headers = request.headers;
  if (process.env.VERCEL === '1') {
    return {
      country: headers.get ? headers.get('x-vercel-ip-country') : headers['x-vercel-ip-country'],
      region: headers.get ? headers.get('x-vercel-ip-country-region') : headers['x-vercel-ip-country-region'],
      city: headers.get ? headers.get('x-vercel-ip-city') : headers['x-vercel-ip-city'],
    };
  }

  // Deterministic geolocation headers are accepted only by the isolated Playwright server.
  if (process.env.NODE_ENV === 'test' && process.env.ACCESS_GEO_TEST_MODE === '1') {
    return {
      country: headers.get ? headers.get('x-test-geo-country') : headers['x-test-geo-country'],
      region: headers.get ? headers.get('x-test-geo-region') : headers['x-test-geo-region'],
      city: headers.get ? headers.get('x-test-geo-city') : headers['x-test-geo-city'],
    };
  }
  return { country: null, region: null, city: null };
}
