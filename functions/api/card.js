// Presente no fim da leitura: a carta do signo por e-mail. O servidor só aceita o número do signo,
// então não dá para usar este endereço para mandar conteúdo livre a terceiros.
import {json, now, sameOrigin, allow, guardarOrigem} from '../_shared.js';
import {emailLigado, previaLocal, enviarEmail, entrarNaLista} from '../_email.js';
const SIGNOS = ['Áries', 'Touro', 'Gêmeos', 'Câncer', 'Leão', 'Virgem', 'Libra', 'Escorpião', 'Sagitário', 'Capricórnio', 'Aquário', 'Peixes'];

export async function onRequestPost({request, env}) {
  if (!env.DB || !sameOrigin(request)) return json({error: 'Serviço indisponível.'}, 403);
  const body = await request.json().catch(() => null);
  const email = String(body?.email || '').trim().toLowerCase(), signo = body?.signo;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return json({error: 'Confira o e-mail.'}, 400);
  if (!Number.isInteger(signo) || !SIGNOS[signo]) return json({error: 'Signo inválido.'}, 400);
  const local = previaLocal(request, env);
  if (!local && !emailLigado(env)) return json({error: 'O envio por e-mail ainda não está ligado. Baixe a carta pelo botão acima.'}, 503);
  if (!await allow(env.DB, 'carta-ip:' + (request.headers.get('CF-Connecting-IP') || 'local'), 8, 900) || !await allow(env.DB, 'carta:' + email, 2, 86400)) return json({error: 'Essa carta já foi enviada. Olhe também a caixa de spam.'}, 429);

  await env.DB.prepare('INSERT OR IGNORE INTO leads(id,email,entrada,created_at) VALUES(?,?,?,?)').bind(crypto.randomUUID(), email, 'cartas', now()).run();
  const lead = await env.DB.prepare('SELECT id FROM leads WHERE email=? AND entrada=?').bind(email, 'cartas').first();
  await guardarOrigem(env.DB, lead.id, body.origem);
  if (body.novidades === true) await env.DB.prepare('INSERT OR IGNORE INTO lead_events(lead_id,step,created_at) VALUES(?,?,?)').bind(lead.id, 'novidades', now()).run();

  const nome = String(body.nome || '').replace(/[^\p{L} '-]/gu, '').trim().slice(0, 30);
  const origem = local ? new URL(request.url).origin : new URL(env.APP_ORIGIN || request.url).origin;
  const imagem = `${origem}/cartas/signos/${signo}.jpg`;
  const ola = nome ? `${nome}, a sua carta chegou` : 'A sua carta chegou';
  const texto = `${ola}.\n\nÉ a carta de ${SIGNOS[signo]}. Guarde, poste ou mande para alguém.\n\n${imagem}\n\nVoltar às cartas: ${origem}/cartas/\n\nVocê recebeu este e-mail porque pediu a carta no Vínculo Astral.`;
  if (local) console.log('CARTA POR E-MAIL (prévia local):', SIGNOS[signo], imagem);
  else {
    const arquivo = await env.ASSETS.fetch(new URL(`/cartas/signos/${signo}.jpg`, request.url));
    if (!arquivo.ok) return json({error: 'Não consegui preparar a carta. Tente de novo.'}, 502);
    const bytes = new Uint8Array(await arquivo.arrayBuffer());
    let binario = ''; for (let i = 0; i < bytes.length; i += 32768) binario += String.fromCharCode(...bytes.subarray(i, i + 32768));
    const html = `<div style="background:#171130;padding:28px 12px;text-align:center;font-family:Georgia,serif;color:#f4ecff"><h1 style="font-weight:normal;font-size:24px;margin:0 0 18px">${ola}</h1><img src="${imagem}" alt="Carta de ${SIGNOS[signo]}" width="420" style="max-width:100%;border-radius:14px"><p style="font-size:16px;line-height:1.5">A imagem vai em anexo. Guarde, poste ou mande para alguém de ${SIGNOS[signo]}.</p><p><a href="${origem}/cartas/" style="color:#f0d08a">Voltar às cartas</a></p><p style="font-size:12px;color:#a99bcc">Você recebeu este e-mail porque pediu a carta no Vínculo Astral.</p></div>`;
    if (!await enviarEmail(env, {para: email, assunto: `Sua carta de ${SIGNOS[signo]}`, texto, html, anexo: {name: `carta-${signo + 1}-vinculo-astral.jpg`, content: btoa(binario)}})) return json({error: 'Não consegui enviar agora. Baixe a carta pelo botão acima.'}, 502);
    if (body.novidades === true) await entrarNaLista(env, email);
  }
  return json({id: lead.id});
}
