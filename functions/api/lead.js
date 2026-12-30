// Entrada por e-mail: guarda o contato e devolve um id anônimo. Não cria conta nem sessão,
// para que saber o e-mail de alguém nunca dê acesso ao que essa pessoa escreveu.
import {json, now, sameOrigin, allow} from '../_shared.js';
const STEPS = /^(mapa|oferta|checkout|porta(sumico|voce)|passo[1-7]|retorno(9|12|15))$/;
export async function onRequestPost({request, env}) {
  if (!env.DB || !sameOrigin(request)) return json({error: 'Serviço indisponível.'}, 403);
  const body = await request.json().catch(() => null);
  if (!await allow(env.DB, 'lead:' + (request.headers.get('CF-Connecting-IP') || 'local'), 60, 900)) return json({error: 'Muitas tentativas.'}, 429);
  if (body?.step) {
    if (!STEPS.test(body.step)) return json({error: 'Passo inválido.'}, 400);
    await env.DB.prepare('INSERT OR IGNORE INTO lead_events(lead_id,step,created_at) SELECT id,?,? FROM leads WHERE id=?').bind(body.step, now(), String(body.id || '')).run();
    return json({ok: true});
  }
  const email = String(body?.email || '').trim().toLowerCase(), entrada = ['direta', 'dinheiro', 'cartas'].includes(body?.entrada) ? body.entrada : 'mapa';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return json({error: 'Confira o e-mail.'}, 400);
  const id = crypto.randomUUID();
  await env.DB.prepare('INSERT OR IGNORE INTO leads(id,email,entrada,created_at) VALUES(?,?,?,?)').bind(id, email, entrada, now()).run();
  // De qual anúncio veio: só letras, números e separadores, para não virar campo de texto livre.
  const origem = String(body?.origem || '').toLowerCase().replace(/[^a-z0-9_./-]/g, '').slice(0, 80);
  if (origem) await env.DB.prepare('INSERT OR IGNORE INTO lead_events(lead_id,step,created_at) SELECT id,?,? FROM leads WHERE id=?').bind('origem:' + origem, now(), id).run();
  // Só devolve o id de um contato recém-criado; e-mail repetido não revela o id antigo.
  const created = await env.DB.prepare('SELECT id FROM leads WHERE id=?').bind(id).first();
  return json({id: created?.id || null});
}
