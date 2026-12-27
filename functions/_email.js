// Envio pelo Brevo. Segredos: BREVO_API_KEY e EMAIL_FROM (remetente verificado no Brevo).
// Sem domínio próprio, o Brevo troca um remetente gmail por um endereço @brevosend.com.
export const emailLigado = env => !!(env.BREVO_API_KEY && env.EMAIL_FROM);
export const previaLocal = (request, env) => env.LOCAL_EMAIL_PREVIEW === '1' && ['localhost', '127.0.0.1', '[::1]', '::1'].includes(new URL(request.url).hostname);
async function brevo(env, caminho, corpo) {
  try {
    const r = await fetch('https://api.brevo.com/v3/' + caminho, {method: 'POST', headers: {'api-key': env.BREVO_API_KEY, 'Content-Type': 'application/json', accept: 'application/json'}, body: JSON.stringify(corpo)});
    if (!r.ok) console.error('Brevo respondeu', r.status);
    return r.ok;
  } catch { console.error('Falha na conexão com o Brevo.'); return false; }
}
export const enviarEmail = (env, {para, assunto, texto, html, anexo}) => brevo(env, 'smtp/email', {
  sender: {email: env.EMAIL_FROM, name: env.EMAIL_NAME || 'Vínculo Astral'}, to: [{email: para}], replyTo: {email: env.EMAIL_FROM}, subject: assunto,
  textContent: texto, ...(html && {htmlContent: html}), ...(anexo && {attachment: [anexo]})
});
// Só entra na lista quem marcou que quer receber avisos.
export const entrarNaLista = (env, email) => env.BREVO_LIST_ID ? brevo(env, 'contacts', {email, listIds: [Number(env.BREVO_LIST_ID)], updateEnabled: true}) : Promise.resolve(false);
