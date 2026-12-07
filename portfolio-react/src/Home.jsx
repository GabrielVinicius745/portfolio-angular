import { useEffect, useState } from 'react';
import Cabecalho from './Cabecalho.jsx';
import CardProjeto from './CardProjeto.jsx';
import Catalogo from './Catalogo.jsx';
import Contato from './Contato.jsx';
import Rodape from './Rodape.jsx';
import { apiRequest } from './api.js';

async function carregarReserva() {
  const resposta = await fetch(`${import.meta.env.BASE_URL}projetos-reserva.json`);
  if (!resposta.ok) throw new Error('Não foi possível carregar a cópia de reserva dos projetos.');
  return resposta.json();
}

function Home() {
  const [projetos, setProjetos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [usandoReserva, setUsandoReserva] = useState(false);

  useEffect(() => {
    let ativo = true;
    async function carregar() {
      try {
        setCarregando(true);
        setErro('');
        setUsandoReserva(false);
        const dados = await apiRequest('/api/projetos');
        if (ativo) setProjetos(Array.isArray(dados) ? dados : []);
      } catch (falha) {
        try {
          const reserva = await carregarReserva();
          if (ativo) {
            setProjetos(Array.isArray(reserva) ? reserva : []);
            setUsandoReserva(true);
          }
        } catch (falhaReserva) {
          if (ativo) setErro(falhaReserva.message || falha.message || 'Não foi possível carregar os projetos.');
        }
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
          {usandoReserva && !carregando && (
            <p className="aviso-reserva" role="status">A API está indisponível. Estes projetos são uma cópia de reserva publicada com o site.</p>
          )}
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
        <Catalogo />
        <div id="contato"><Contato /></div>
      </main>
      <Rodape />
    </>
  );
}

export default Home;
