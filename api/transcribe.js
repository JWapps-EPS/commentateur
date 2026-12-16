import { json, checkAccess, albert, modelsOf } from './_albert.js';

// Reçoit un court extrait audio (quelques secondes), le fait transcrire par Albert, renvoie le texte.
export async function POST(request) {
  const denied = checkAccess(request);
  if (denied) return denied;
  const type = request.headers.get('content-type') || 'audio/webm';
  const audio = await request.arrayBuffer();
  if (!audio.byteLength) return json({ error: 'bad_request' }, 400);
  if (audio.byteLength > 4_000_000) return json({ error: 'too_big' }, 413);
  let models;
  try { models = await modelsOf('automatic-speech-recognition'); } catch (e) { return json({ error: 'albert_unreachable', message: String(e.message) }, 502); }
  if (!models.length) return json({ error: 'no_model' }, 502);
  const ext = type.includes('mp4') ? 'mp4' : type.includes('ogg') ? 'ogg' : type.includes('wav') ? 'wav' : 'webm';
  // Prénoms des joueurs (envoyés par la page) : donnés au modèle comme vocabulaire, pour qu'il les écrive correctement.
  let hint = '';
  try { hint = decodeURIComponent(request.headers.get('x-hint') || '').replace(/[\r\n]+/g, ' ').slice(0, 600); } catch {}
  let last = null;
  for (const model of models.slice(0, 2)) {
    const form = new FormData();
    form.append('file', new Blob([audio], { type: type.split(';')[0] }), 'extrait.' + ext);
    form.append('model', model);
    form.append('language', 'fr');
    if (hint) form.append('prompt', hint);
    let r = await albert('/audio/transcriptions', { method: 'POST', body: form });
    if (hint && (r.status === 400 || r.status === 422)) {
      // Au cas où le modèle refuserait le vocabulaire : on réessaie sans.
      form.delete('prompt');
      r = await albert('/audio/transcriptions', { method: 'POST', body: form });
    }
    if (r.ok) {
      const d = await r.json();
      return json({ text: d.text || '' });
    }
    last = r.status;
    if (r.status === 429) return json({ error: 'rate_limited' }, 429);
    if (r.status !== 503 && r.status !== 404) break;
  }
  return json({ error: 'albert_error', status: last }, 502);
}
