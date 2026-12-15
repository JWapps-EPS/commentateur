// Outils partagés : la clé Albert reste ici, côté serveur, jamais dans la page.
const BASE = (process.env.ALBERT_BASE_URL || 'https://albert.api.etalab.gouv.fr/v1').replace(/\/$/, '');

export function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
}

// Code d'accès facultatif (variable APP_CODE) pour que personne d'autre n'utilise votre clé.
export function checkAccess(request) {
  if (!process.env.ALBERT_API_KEY) return json({ error: 'missing_key', message: "La variable ALBERT_API_KEY n'est pas réglée sur Vercel." }, 500);
  const code = process.env.APP_CODE;
  if (code && request.headers.get('x-app-code') !== code) return json({ error: 'bad_code', message: "Code d'accès manquant ou incorrect." }, 401);
  return null;
}

export function albert(path, init = {}) {
  return fetch(BASE + path, { ...init, headers: { ...(init.headers || {}), authorization: 'Bearer ' + process.env.ALBERT_API_KEY } });
}

let cache = null, cachedAt = 0;
// Liste des modèles d'un type donné. ALBERT_TEXT_MODEL / ALBERT_AUDIO_MODEL passent en premier s'ils sont réglés.
export async function modelsOf(type) {
  if (!cache || Date.now() - cachedAt > 3600e3) {
    const r = await albert('/models');
    if (!r.ok) throw new Error('models ' + r.status);
    cache = (await r.json()).data || [];
    cachedAt = Date.now();
  }
  const pref = type === 'text-generation' ? process.env.ALBERT_TEXT_MODEL : process.env.ALBERT_AUDIO_MODEL;
  let ids = cache.filter(m => m.type === type).map(m => m.id);
  if (type === 'text-generation') {
    // Ordre de préférence : modèles qui répondent vite et proprement en JSON d'abord.
    // gpt-oss raisonne longtemps (risque de réponse coupée) ; deepseek est réservé à certaines administrations.
    const rank = id => { const i = id.toLowerCase();
      return i.includes('gemma') ? 0 : i.includes('mistral-small') ? 1 : i.includes('ministral') ? 2 : i.includes('gpt-oss') ? 3 : i.includes('deepseek') ? 5 : 4; };
    ids = ids.sort((a, b) => rank(a) - rank(b));
  }
  return pref ? [pref, ...ids.filter(i => i !== pref)] : ids;
}
