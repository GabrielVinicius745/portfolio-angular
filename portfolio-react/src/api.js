// URL-base configurável para localhost ou para a porta encaminhada do Codespace.
export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '');

export async function apiRequest(caminho, opcoes = {}) {
  const { token, headers: headersExtras, ...config } = opcoes;
  const headers = {
    ...(config.body ? { 'Content-Type': 'application/json' } : {}),
    ...headersExtras,
  };

  if (token) headers.Authorization = `Bearer ${token}`;

  let resposta;
  try {
    resposta = await fetch(`${API_URL}${caminho}`, { ...config, headers });
  } catch {
    throw new Error('Não foi possível conectar à API. Confira se ela está ligada e se VITE_API_URL está correto.');
  }

  const texto = await resposta.text();
  let dados = null;
  if (texto) {
    try { dados = JSON.parse(texto); }
    catch { dados = { erro: texto }; }
  }

  if (!resposta.ok) {
    throw new Error(dados?.erro || dados?.mensagem || `Erro HTTP ${resposta.status}`);
  }

  return dados;
}
