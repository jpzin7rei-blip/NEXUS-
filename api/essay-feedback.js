// NEXUS — correção de redação ENEM via Vercel AI Gateway.
// Segredos ficam somente nas variáveis de ambiente da Vercel.
module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Método não permitido.' });
  }
  // A URL e a chave anon/publishable são públicas e já vêm da configuração do cliente.
  // A chave de IA continua exclusivamente no ambiente seguro da Vercel.
  const supabaseUrl = process.env.SUPABASE_URL || req.headers['x-supabase-url'];
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || req.headers.apikey;
  const gatewayKey = process.env.AI_GATEWAY_API_KEY;
  if (!supabaseUrl || !supabaseAnonKey) {
    return res.status(503).json({ error: 'A integração do Supabase ainda não foi configurada no servidor.' });
  }
  const authorization = req.headers.authorization || '';
  if (!authorization.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Entre na sua conta NEXUS para solicitar a correção.' });
  }
  try {
    const authResponse = await fetch(supabaseUrl.replace(/\/$/, '') + '/auth/v1/user', {
      headers: { apikey: supabaseAnonKey, Authorization: authorization }
    });
    if (!authResponse.ok) return res.status(401).json({ error: 'Sessão inválida ou expirada. Entre novamente.' });
    const user = await authResponse.json();
    if (!user || !user.id) return res.status(401).json({ error: 'Não foi possível validar sua conta.' });
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const theme = String(body.theme || 'Tema não informado').slice(0, 500);
    const essay = String(body.text || '').trim();
    if (essay.length < 120) return res.status(400).json({ error: 'A redação precisa ter pelo menos 120 caracteres.' });
    if (essay.length > 12000) return res.status(413).json({ error: 'O texto ultrapassou o limite de 12.000 caracteres.' });
    if (!gatewayKey) {
      return res.status(503).json({ error: 'A correção por IA ainda precisa ser ativada no servidor (AI_GATEWAY_API_KEY).' });
    }
    const prompt = `Você é um corretor pedagógico de redações no formato ENEM. Avalie o texto com rigor, clareza e respeito. Não reescreva a redação inteira e não invente fontes. Tema: ${theme}\n\nREDAÇÃO:\n${essay}\n\nEntregue em português do Brasil, nesta ordem: (1) diagnóstico geral; (2) tabela textual com C1, C2, C3, C4 e C5, nota estimada de 0 a 200 por competência e justificativa; (3) nota total estimada de 0 a 1000, deixando claro que não é nota oficial; (4) pontos fortes; (5) três prioridades concretas de melhoria; (6) exemplos curtos de como melhorar trechos, sem escrever uma redação substituta. Se o texto fugir do tema, explique isso claramente. Não atribua nota máxima sem evidência no texto.`;
    const response = await fetch('https://ai-gateway.vercel.sh/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + gatewayKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: process.env.AI_GATEWAY_MODEL || 'openai/gpt-6-astra',
        messages: [
          { role: 'system', content: 'Você é um avaliador educacional criterioso, formativo e transparente. Sua avaliação é estimativa para estudo, não substitui a banca oficial.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.2,
        max_tokens: 1800
      })
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      console.error('NEXUS AI Gateway error:', response.status, result);
      return res.status(502).json({ error: 'O serviço de IA não respondeu corretamente. Tente novamente mais tarde.' });
    }
    const feedback = result.choices && result.choices[0] && result.choices[0].message && result.choices[0].message.content;
    if (!feedback) return res.status(502).json({ error: 'A IA retornou uma resposta vazia.' });
    return res.status(200).json({ feedback, estimated: true });
  } catch (error) {
    console.error('NEXUS essay correction failed:', error);
    return res.status(500).json({ error: 'Falha interna ao corrigir a redação.' });
  }
};
