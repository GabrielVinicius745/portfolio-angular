import { useEffect, useState } from 'react';
import Cabecalho from './Cabecalho.jsx';
import CardProjeto from './CardProjeto.jsx';
import Contato from './Contato.jsx';
import Rodape from './Rodape.jsx';
import { apiRequest } from './api.js';

function Home() {
  const [projetos, setProjetos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  useEffect(() => {
    let ativo = true;
    async function carregar() {
      try {
        setCarregando(true);
        setErro('');
        const dados = await apiRequest('/api/projetos');
        if (ativo) setProjetos(Array.isArray(dados) ? dados : []);
      } catch (falha) {
        if (ativo) setErro(falha.message || 'Não foi possível carregar os projetos.');
      } finally {
        if (ativo) setCarregando(false);
      }
    }
    carregar();
    return () => { ativo = false; };
  }, []);

  return (
    <>
      <Cabecalho />
      <main>
        <section id="projetos">
          <h2>Projetos</h2>
          {carregando && <p role="status">Carregando projetos...</p>}
          {!carregando && erro && <p className="erro" role="alert">{erro}</p>}
          {!carregando && !erro && projetos.length === 0 && (
            <p role="status">Nenhum projeto publicado no momento.</p>
          )}
          {!carregando && !erro && projetos.length > 0 && (
            <div className="cards">
              {projetos.map((p) => (
                <CardProjeto key={p.id} nome={p.nome} descricao={p.descricao}
                  tecnologias={p.tecnologias} link_github={p.link_github} ano={p.ano} />
              ))}
            </div>
          )}
        </section>
        <div id="contato"><Contato /></div>
      </main>
      <Rodape />
    </>
  );
}

export default Home;
