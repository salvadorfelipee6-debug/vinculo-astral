export const now = () => Math.floor(Date.now() / 1000);
export const json = (body, status = 200, extra = {}) => new Response(JSON.stringify(body), {status, headers: {'Content-Type':'application/json; charset=utf-8', 'Cache-Control':'no-store', 'X-Content-Type-Options':'nosniff', ...extra}});
export const randomToken = () => Array.from(crypto.getRandomValues(new Uint8Array(32)), x => x.toString(16).padStart(2,'0')).join('');
export async function hash(value) { return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))), x=>x.toString(16).padStart(2,'0')).join(''); }
export function sameOrigin(request) { const origin = request.headers.get('Origin'); return !!origin && origin === new URL(request.url).origin; }
export async function allow(db,key,max,seconds) { const t=now(), bucket=await hash(key); const row=await db.prepare(`INSERT INTO login_limits(bucket,window_start,attempts) VALUES(?,?,1) ON CONFLICT(bucket) DO UPDATE SET attempts=CASE WHEN window_start<=? THEN 1 ELSE attempts+1 END,window_start=CASE WHEN window_start<=? THEN ? ELSE window_start END RETURNING attempts`).bind(bucket,t,t-seconds,t-seconds,t).first();return row.attempts<=max; }
export async function memberFor(request, env) {
  if (!env.DB) return null;
  const token = request.headers.get('Cookie')?.match(/(?:^|;\s*)__Host-va_session=([a-f0-9]{64})(?:;|$)/)?.[1];
  if (!token) return null;
  return env.DB.prepare('SELECT m.id,m.email,m.name,m.sign FROM sessions s JOIN members m ON m.id=s.member_id WHERE s.token_hash=? AND s.expires_at>?').bind(await hash(token), now()).first();
}
export async function entitlement(env, member) {
  if (env.ADMIN_EMAIL && member.email.toLowerCase() === env.ADMIN_EMAIL.trim().toLowerCase()) return {level:4, plan:'admin'};
  const rows = await env.DB.prepare("SELECT plan,purchased_at FROM orders WHERE member_id=? AND status='active' AND plan='entrada' UNION ALL SELECT 'clube' AS plan,started_at AS purchased_at FROM subscriptions WHERE member_id=? AND status IN ('active','cancelled') AND access_until>?").bind(member.id,member.id,now()).all();
  // Semanas contadas desde a compra, até o teto de cada plano.
  const semanas = (desde, teto) => Math.min(teto, Math.max(1, 1 + Math.floor((now()-desde)/604800)));
  let trilha = null, anual = null;
  for (const o of rows.results) {
    const teto = o.plan === 'clube' ? 4 : 3, atual = {level: semanas(o.purchased_at, teto), desde: o.purchased_at};
    if (o.plan === 'clube') { if (!anual || atual.level > anual.level) anual = atual; }
    else if (!trilha || atual.level > trilha.level) trilha = atual;
  }
  // Quem paga o anual passa a ser anual na hora, sem perder o que a trilha já tinha aberto.
  if (anual) { const level = Math.max(anual.level, trilha?.level || 0); return {level, plan:'clube', nextUnlock: level < 4 ? anual.desde + level*604800 : null}; }
  if (trilha) return {level: trilha.level, plan:'entrada', nextUnlock: trilha.level < 3 ? trilha.desde + trilha.level*604800 : null};
  return {level:0, plan:null};
}
export async function requireMember(request, env, minLevel=1) { const member=await memberFor(request,env); if (!member) return {error:json({error:'Entre para continuar.'},401)}; const access=await entitlement(env,member); if (access.level < minLevel) return {error:json({error:'Conteúdo ainda não liberado.'},403)}; return {member,access}; }
// Link de uso único e, quando pedido, também um código de 6 números para digitar na própria tela:
// quem abre o site dentro do Instagram não perde o que já respondeu indo para outro navegador.
export const chaveCodigo = (membroId, codigo) => hash(`codigo:${membroId}:${codigo}`);
export async function novoAcesso(db, membroId, segundos, comCodigo) {
  const t = now(), token = randomToken();
  const grava = chave => db.prepare('INSERT OR REPLACE INTO login_links(token_hash,member_id,expires_at,created_at) VALUES(?,?,?,?)').bind(chave, membroId, t+segundos, t).run();
  await grava(await hash(token));
  if (!comCodigo) return {token};
  const codigo = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, '0');
  await grava(await chaveCodigo(membroId, codigo));
  return {token, codigo};
}
// De qual anúncio veio: só letras, números e separadores, para não virar campo de texto livre.
export async function guardarOrigem(db, leadId, valor) {
  const origem = String(valor || '').toLowerCase().replace(/[^a-z0-9_./-]/g, '').slice(0, 80);
  // Vale o primeiro anúncio registrado para o contato.
  if (origem) await db.prepare("INSERT OR IGNORE INTO lead_events(lead_id,step,created_at) SELECT id,?,? FROM leads WHERE id=? AND NOT EXISTS(SELECT 1 FROM lead_events WHERE lead_id=leads.id AND step LIKE 'origem:%')").bind('origem:' + origem, now(), leadId).run();
}
export function cookie(token, maxAge) { return `__Host-va_session=${token}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Strict`; }
