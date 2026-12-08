import {allowAccessCheck, checkTrustedLocation, createAccessToken, sessionCookie, privateHeaders, accessSecret} from '../../server/access.js';
import {getTrustedLocation} from '../../server/geography.js';

export default function handler(request, response) {
  for (const [key, value] of Object.entries(privateHeaders())) response.setHeader(key, value);
  if (request.method !== 'POST') return response.status(405).json({error: 'Método não permitido.'});
  try {
    accessSecret();
    if (!allowAccessCheck(request)) return response.status(429).json({status: 'unavailable'});
    const location = getTrustedLocation(request);
    const result = checkTrustedLocation(request);
    if (result.status === 'blocked') {
      response.setHeader('Set-Cookie', sessionCookie('', {clear: true}));
      return response.status(403).json({status: 'blocked'});
    }
    if (result.status !== 'allowed') {
      response.setHeader('Set-Cookie', sessionCookie('', {clear: true}));
      return response.status(503).json({status: 'unavailable'});
    }
    response.setHeader('Set-Cookie', sessionCookie(createAccessToken(location)));
    return response.status(200).json({status: 'allowed'});
  } catch {
    response.setHeader('Set-Cookie', sessionCookie('', {clear: true}));
    return response.status(503).json({status: 'unavailable'});
  }
}
