import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Cabecalho from './Cabecalho.jsx';
import Rodape from './Rodape.jsx';
import { useAuth } from './AuthContext.jsx';

function Login() {
  const { autenticado, entrar } = useAuth();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);
  const navegar = useNavigate();
  const local = useLocation();
  const destino = local.state?.de || '/gestao';

  if (autenticado) return <Navigate to="/gestao" replace />;

  async function enviar(e) {
    e.preventDefault();
    setErro('');
    setCarregando(true);
    try {
      await entrar(email.trim(), senha);
      navegar(destino, { replace: true });
    } catch (falha) {
      setErro(falha.message || 'Não foi possível entrar.');
    } finally {
      setCarregando(false);
    }
  }

  return (
    <>
      <Cabecalho />
      <main className="pagina-form">
        <h2>Entrar na gestão</h2>
        <form onSubmit={enviar}>
          <label>E-mail
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" />
          </label>
          <label>Senha
            <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} required autoComplete="current-password" />
          </label>
          {erro && <p className="erro" role="alert">{erro}</p>}
          <button type="submit" disabled={carregando}>{carregando ? 'Entrando...' : 'Entrar'}</button>
        </form>
        <p><Link to="/">Voltar ao portfólio</Link></p>
      </main>
      <Rodape />
    </>
  );
}

export default Login;
