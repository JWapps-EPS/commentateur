import { json, checkAccess, albert, modelsOf } from './_albert.js';

// Reçoit le texte de consigne construit par la page, demande à Albert, renvoie sa réponse.
export async function POST(request) {
  const denied = checkAccess(request);
  if (denied) return denied;
  let body;
  try { body = await request.json(); } catch { return json({ error: 'bad_request' }, 400); }
  const prompt = String(body.prompt || '').slice(0, 20000);
  if (!prompt) return json({ error: 'bad_request' }, 400);
  let models;
  try { models = await modelsOf('text-generation'); } catch (e) { return json({ error: 'albert_unreachable', message: String(e.message) }, 502); }
  if (!models.length) return json({ error: 'no_model' }, 502);
  let last = null;
  for (const model of models.slice(0, 3)) {
    const r = await albert('/chat/completions', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ model, temperature: 0.1, max_tokens: 800, messages: [{ role: 'user', content: prompt }] })
    });
    if (r.ok) {
      const d = await r.json();
      return json({ text: d.choices?.[0]?.message?.content || '', model });
    }
    last = r.status;
    if (r.status === 429) return json({ error: 'rate_limited' }, 429);
    if (r.status !== 503 && r.status !== 404) break; // 503 = modèle saturé : on essaie le suivant
  }
  return json({ error: 'albert_error', status: last }, 502);
}
