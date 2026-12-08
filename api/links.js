import {requireAccess, privateContent, publicTarget} from '../server/vercel-api.js';

export default function handler(request, response) {
  if (request.method !== 'GET') return response.status(405).json({error: 'Método não permitido.'});
  if (!requireAccess(request, response)) return;
  try {
    const {kind, id} = request.query;
    const content = privateContent();
    let target = '';
    if (kind === 'site' && id === 'primary') target = publicTarget(content.settings?.links?.[0]);
    if (kind === 'modal') target = publicTarget(content.settings?.videoModalEnabled
      ? content.settings.videoModalUrl
      : content.posts.find(post => post.id === id)?.modalUrl);
    if (!target) return response.status(404).json({error: 'Link indisponível.'});
    response.setHeader('Cache-Control', 'private, no-store, max-age=0');
    response.setHeader('CDN-Cache-Control', 'no-store');
    response.setHeader('Vercel-CDN-Cache-Control', 'no-store');
    return response.redirect(302, target);
  } catch { return response.status(503).json({error: 'Link temporariamente indisponível.'}); }
}
