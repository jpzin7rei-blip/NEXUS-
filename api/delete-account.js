// NEXUS — exclusão permanente da conta autenticada e dos dados vinculados.
// SUPABASE_SERVICE_ROLE_KEY é lida exclusivamente no servidor; nunca enviar ao navegador.
module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Método não permitido.' });
  }

  // Rejeita chamadas originadas de outro site quando o navegador envia Origin.
  const origin = req.headers.origin;
  const host = req.headers.host;
  if (origin && host) {
    try {
      if (new URL(origin).host !== host) return res.status(403).json({ error: 'Origem não autorizada.' });
    } catch {
      return res.status(403).json({ error: 'Origem não autorizada.' });
    }
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    return res.status(503).json({ error: 'SERVICE_NOT_CONFIGURED' });
  }

  const authorization = req.headers.authorization || '';
  if (!authorization.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Entre na sua conta para solicitar a exclusão.' });
  }

  try {
    // Confirma a identidade usando o token do próprio titular.
    const verified = await fetch(supabaseUrl.replace(/\/$/, '') + '/auth/v1/user', {
      headers: { apikey: anonKey, Authorization: authorization }
    });
    if (!verified.ok) return res.status(401).json({ error: 'Sessão inválida ou expirada. Entre novamente.' });
    const user = await verified.json();
    if (!user || !user.id) return res.status(401).json({ error: 'Não foi possível validar a conta.' });

    // A chave administrativa permanece apenas no ambiente privado da função.
    const deleted = await fetch(
      supabaseUrl.replace(/\/$/, '') + '/auth/v1/admin/users/' + encodeURIComponent(user.id),
      { method: 'DELETE', headers: { apikey: serviceRoleKey, Authorization: 'Bearer ' + serviceRoleKey } }
    );
    if (!deleted.ok) {
      // Não registrar e-mail, token, corpo da requisição ou dados do titular.
      console.error('NEXUS account deletion provider error:', deleted.status);
      return res.status(502).json({ error: 'Não foi possível concluir a exclusão no serviço de contas.' });
    }

    // user_app_state usa ON DELETE CASCADE e é removido junto com o usuário.
    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error('NEXUS account deletion request failed.');
    return res.status(500).json({ error: 'Falha interna ao processar a solicitação.' });
  }
};
