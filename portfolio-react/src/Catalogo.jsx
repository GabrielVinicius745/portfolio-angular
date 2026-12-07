import { useEffect, useState } from 'react';
import { apiRequest } from './api.js';

async function carregarReserva() {
  const resposta = await fetch(`${import.meta.env.BASE_URL}tecnologias-reserva.json`);
  if (!resposta.ok) throw new Error('Não foi possível carregar a cópia de reserva do catálogo.');
  return resposta.json();
}

function Catalogo() {
  const [tecnologias, setTecnologias] = useState([]);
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
        const dados = await apiRequest('/api/tecnologias');
        if (ativo) setTecnologias(Array.isArray(dados) ? dados : []);
      } catch (falha) {
        try {
          const reserva = await carregarReserva();
          if (ativo) {
            setTecnologias(Array.isArray(reserva) ? reserva : []);
            setUsandoReserva(true);
          }
        } catch (falhaReserva) {
          if (ativo) setErro(falhaReserva.message || falha.message || 'Não foi possível carregar o catálogo.');
        }
      } finally {
        if (ativo) setCarregando(false);
      }
    }
    carregar();
    return () => { ativo = false; };
  }, []);

  return (
    <section id="catalogo">
      <h2>Catálogo de tecnologias</h2>
      {carregando && <p role="status">Carregando catálogo...</p>}
      {usandoReserva && !carregando && (
        <p className="aviso-reserva" role="status">A API está indisponível. Este catálogo é uma cópia de reserva publicada com o site.</p>
      )}
      {!carregando && erro && <p className="erro" role="alert">{erro}</p>}
      {!carregando && !erro && tecnologias.length === 0 && (
        <p role="status">Nenhuma tecnologia cadastrada no momento.</p>
      )}
      {!carregando && !erro && tecnologias.length > 0 && (
        <div className="cards">
          {tecnologias.map((tecnologia) => (
            <article className="card" key={tecnologia.id}>
              <h3>{tecnologia.nome}</h3>
              <p className="meta">{tecnologia.categoria} · {tecnologia.ano_criacao}</p>
              <p>{tecnologia.descricao}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default Catalogo;
