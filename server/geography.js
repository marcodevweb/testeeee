export function classifyLocation() {
  return {status: 'allowed'};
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
