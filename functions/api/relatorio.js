// Resultado por anúncio, só em números. Nenhum e-mail ou resposta de cliente sai daqui.
import {json, now, memberFor} from '../_shared.js';
const compra = status => `EXISTS(SELECT 1 FROM members m JOIN orders o ON o.member_id=m.id WHERE m.email=c.email AND o.status='${status}')`;
export async function onRequestGet({request, env}) {
  const member = await memberFor(request, env);
  if (!member) return json({error: 'Entre para continuar.'}, 401);
  if (![env.ADMIN_EMAIL, env.RELATORIO_EMAIL].some(x => x && member.email.toLowerCase() === x.trim().toLowerCase())) return json({error: 'Este relatório é só da administradora.'}, 403);
  const dias = Math.min(365, Math.max(1, Number(new URL(request.url).searchParams.get('dias')) || 30)), desde = now() - dias * 86400;
  const marcou = passo => `MAX(CASE WHEN e.step='${passo}' THEN 1 ELSE 0 END) AS ${passo}`;
  const {results} = await env.DB.prepare(`WITH c AS (SELECT l.email AS email, COALESCE(MAX(CASE WHEN e.step LIKE 'origem:%' THEN substr(e.step,8) END),'') AS origem, ${marcou('oferta')}, ${marcou('checkout')}, ${marcou('passo1')}
    FROM leads l LEFT JOIN lead_events e ON e.lead_id=l.id WHERE l.created_at>? GROUP BY l.id)
    SELECT origem, COUNT(*) AS contatos, SUM(oferta) AS oferta, SUM(checkout) AS checkout, SUM(${compra('active')}) AS compraram, SUM(passo1) AS passo1, SUM(${compra('revoked')}) AS reembolsos
    FROM c GROUP BY origem ORDER BY contatos DESC, origem`).bind(desde).all();
  const total = await env.DB.prepare("SELECT COUNT(DISTINCT CASE WHEN status='active' THEN member_id END) AS compradoras, COUNT(DISTINCT CASE WHEN status='revoked' THEN member_id END) AS reembolsos FROM orders WHERE purchased_at>?").bind(desde).first();
  return json({dias, linhas: results, total});
}
