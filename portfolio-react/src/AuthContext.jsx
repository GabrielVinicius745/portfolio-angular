import { createContext, useContext, useMemo, useState } from 'react';
import { apiRequest } from './api.js';

const AuthContext = createContext(null);
const CHAVE_TOKEN = 'portfolio_token';

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(CHAVE_TOKEN) || '');

  function guardarToken(novoToken) {
    if (novoToken) {
      localStorage.setItem(CHAVE_TOKEN, novoToken);
      setToken(novoToken);
    } else {
      localStorage.removeItem(CHAVE_TOKEN);
      setToken('');
    }
  }

  async function entrar(email, senha) {
    const dados = await apiRequest('/api/login', {
      method: 'POST',
      body: JSON.stringify({ email, senha }),
    });
    if (!dados?.token) throw new Error('A API não retornou um token válido.');
    guardarToken(dados.token);
  }

  function sair() {
    guardarToken('');
  }

  async function requisicaoPrivada(caminho, opcoes = {}) {
    return apiRequest(caminho, {
      ...opcoes,
      token,
      onUnauthorized: sair,
    });
  }

  const valor = useMemo(
    () => ({ token, autenticado: Boolean(token), entrar, sair, requisicaoPrivada }),
    [token],
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error('useAuth precisa estar dentro de AuthProvider.');
  return contexto;
}
