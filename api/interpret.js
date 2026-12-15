import { json, checkAccess, albert, modelsOf } from './_albert.js';

// Retire un éventuel raisonnement <think>…</think> et les balises ```json.
function tidy(t) {
  return String(t || '').replace(/<think>[\s\S]*?<\/think>/gi, '').replace(/```(?:json)?/gi, '').trim();
}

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
  const tried = [];
  for (const model of models.slice(0, 4)) {
    let r;
    try {
      r = await albert('/chat/completions', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ model, temperature: 0.1, max_tokens: 2000, messages: [{ role: 'user', content: prompt }] })
      });
    } catch (e) { tried.push(model + ':reseau'); continue; }
    if (r.status === 429) return json({ error: 'rate_limited' }, 429);
    if (!r.ok) {
      const detail = (await r.text().catch(() => '')).slice(0, 200);
      console.log('interpret', model, r.status, detail);
      tried.push(model + ':' + r.status);
      continue; // modèle indisponible, refusé ou saturé : on essaie le suivant
    }
    const d = await r.json();
    const text = tidy(d.choices?.[0]?.message?.content);
    if (!text) { console.log('interpret', model, 'réponse vide', d.choices?.[0]?.finish_reason); tried.push(model + ':vide'); continue; }
    return json({ text, model });
  }
  return json({ error: 'albert_error', message: 'Aucun modèle n\'a répondu : ' + tried.join(', ') }, 502);
}
