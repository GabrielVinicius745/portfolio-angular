import { Link, NavLink } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';

function Cabecalho() {
  const { autenticado, sair } = useAuth();

  return (
    <header>
      <h1><Link to="/">Meu Portfólio</Link></h1>
      <nav aria-label="Navegação principal">
        <NavLink to="/" end>Início</NavLink>
        <a href="/#projetos">Projetos</a>
        <a href="/#contato">Contato</a>
        {autenticado ? (
          <>
            <NavLink to="/gestao">Gestão</NavLink>
            <button type="button" className="link-nav" onClick={sair}>Sair</button>
          </>
        ) : (
          <NavLink to="/login">Entrar</NavLink>
        )}
      </nav>
    </header>
  );
}

export default Cabecalho;
