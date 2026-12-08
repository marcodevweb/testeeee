import {requireAccess, privateContent} from '../server/vercel-api.js';

export default function handler(request, response) {
  if (request.method !== 'GET') return response.status(405).json({error: 'Método não permitido.'});
  if (!requireAccess(request, response)) return;
  try { return response.status(200).json(privateContent().settings); }
  catch { return response.status(503).json({error: 'Configurações temporariamente indisponíveis.'}); }
}
