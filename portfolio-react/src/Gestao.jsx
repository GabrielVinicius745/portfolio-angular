import { useCallback, useEffect, useState } from 'react';
import Cabecalho from './Cabecalho.jsx';
import Rodape from './Rodape.jsx';
import { useAuth } from './AuthContext.jsx';

const FORM_INICIAL = {
  nome: '', descricao: '', tecnologias: '', link_github: '', ano: new Date().getFullYear(), status: 'publicado',
};

function Gestao() {
  const { requisicaoPrivada } = useAuth();
  const [projetos, setProjetos] = useState([]);
  const [formulario, setFormulario] = useState(FORM_INICIAL);
  const [editando, setEditando] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');
  const [aviso, setAviso] = useState('');
  const [apiIndisponivel, setApiIndisponivel] = useState(false);

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro('');
    setApiIndisponivel(false);
    try {
      const dados = await requisicaoPrivada('/api/projetos/todos');
      setProjetos(Array.isArray(dados) ? dados : []);
    } catch (falha) {
      const indisponivel = falha.message.includes('Não foi possível conectar') || falha.message.includes('não foi configurado');
      setApiIndisponivel(indisponivel);
      setErro(indisponivel
        ? 'A API está indisponível. O cadastro, a edição e a exclusão precisam da API ligada.'
        : falha.message || 'Não foi possível carregar os projetos.');
    } finally {
      setCarregando(false);
    }
  }, [requisicaoPrivada]);

  useEffect(() => { carregar(); }, [carregar]);

  function alterarCampo(e) {
    const { name, value } = e.target;
    setFormulario((atual) => ({ ...atual, [name]: value }));
  }

  function iniciarEdicao(projeto) {
    setEditando(projeto.id);
    setFormulario({
      nome: projeto.nome || '', descricao: projeto.descricao || '',
      tecnologias: projeto.tecnologias || '', link_github: projeto.link_github || '',
      ano: projeto.ano || new Date().getFullYear(), status: projeto.status || 'publicado',
    });
    setAviso('');
    setErro('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function cancelarEdicao() {
    setEditando(null);
    setFormulario(FORM_INICIAL);
  }

  async function salvar(e) {
    e.preventDefault();
    setErro('');
    setAviso('');
    setSalvando(true);
    const dados = { ...formulario, ano: Number(formulario.ano) };
    try {
      if (editando !== null) {
        await requisicaoPrivada(`/api/projetos/${editando}`, {
          method: 'PUT', body: JSON.stringify(dados),
        });
        setAviso('Projeto atualizado com sucesso.');
      } else {
        await requisicaoPrivada('/api/projetos', {
          method: 'POST', body: JSON.stringify(dados),
        });
        setAviso('Projeto cadastrado com sucesso.');
      }
      cancelarEdicao();
      await carregar();
    } catch (falha) {
      const indisponivel = falha.message.includes('Não foi possível conectar') || falha.message.includes('não foi configurado');
      setApiIndisponivel(indisponivel);
      setErro(indisponivel
        ? 'A API está indisponível. O cadastro, a edição e a exclusão precisam da API ligada.'
        : falha.message || 'Não foi possível salvar o projeto.');
    } finally {
      setSalvando(false);
    }
  }

  async function excluir(projeto) {
    if (!window.confirm(`Deseja realmente excluir "${projeto.nome}"?`)) return;
    setErro('');
    setAviso('');
    try {
      await requisicaoPrivada(`/api/projetos/${projeto.id}`, { method: 'DELETE' });
      setProjetos((atuais) => atuais.filter((p) => p.id !== projeto.id));
      if (editando === projeto.id) cancelarEdicao();
      setAviso('Projeto excluído com sucesso.');
    } catch (falha) {
      const indisponivel = falha.message.includes('Não foi possível conectar') || falha.message.includes('não foi configurado');
      setApiIndisponivel(indisponivel);
      setErro(indisponivel
        ? 'A API está indisponível. O cadastro, a edição e a exclusão precisam da API ligada.'
        : falha.message || 'Não foi possível excluir o projeto.');
    }
  }

  return (
    <>
      <Cabecalho />
      <main>
        <h2>Área de gestão</h2>
        <p>Cadastre, edite e exclua os projetos armazenados na API.</p>
        {apiIndisponivel && <p className="erro" role="alert">A gestão precisa da API Node ligada para consultar e alterar os dados. Ligue a API e atualize esta página para usar o CRUD.</p>}
        <section className="painel-form">
          <h3>{editando !== null ? 'Editar projeto' : 'Novo projeto'}</h3>
          <form onSubmit={salvar}>
            <fieldset disabled={apiIndisponivel || salvando}>
              <label>Nome
                <input name="nome" value={formulario.nome} onChange={alterarCampo} required maxLength="150" />
              </label>
              <label>Descrição
                <textarea name="descricao" value={formulario.descricao} onChange={alterarCampo} rows="3" />
              </label>
              <label>Tecnologias
                <input name="tecnologias" value={formulario.tecnologias} onChange={alterarCampo} placeholder="React, Node, MySQL" />
              </label>
              <label>Link do GitHub
                <input name="link_github" type="url" value={formulario.link_github} onChange={alterarCampo} placeholder="https://github.com/..." />
              </label>
              <label>Ano
                <input name="ano" type="number" min="2000" max="2100" value={formulario.ano} onChange={alterarCampo} required />
              </label>
              <label>Status
                <select name="status" value={formulario.status} onChange={alterarCampo}>
                  <option value="publicado">Publicado</option>
                  <option value="rascunho">Rascunho</option>
                </select>
              </label>
              <div className="acoes-form">
                <button type="submit">{salvando ? 'Salvando...' : editando !== null ? 'Salvar alterações' : 'Cadastrar projeto'}</button>
                {editando !== null && <button type="button" className="secundario" onClick={cancelarEdicao}>Cancelar</button>}
              </div>
            </fieldset>
          </form>
        </section>

        {erro && !apiIndisponivel && <p className="erro" role="alert">{erro}</p>}
        {aviso && <p className="sucesso" role="status">{aviso}</p>}
        <section>
          <h3>Projetos cadastrados</h3>
          {carregando && <p role="status">Carregando projetos...</p>}
          {!carregando && apiIndisponivel && <p role="status">A lista de projetos será exibida quando a API estiver disponível.</p>}
          {!carregando && !apiIndisponivel && projetos.length === 0 && <p>Nenhum projeto cadastrado.</p>}
          {!carregando && !apiIndisponivel && projetos.length > 0 && (
            <div className="lista-gestao">
              {projetos.map((p) => (
                <article className="item-gestao" key={p.id}>
                  <div>
                    <h4>{p.nome}</h4>
                    <p>{p.tecnologias} · {p.ano} · <strong>{p.status || 'publicado'}</strong></p>
                    <p>{p.descricao}</p>
                  </div>
                  <div className="acoes-item">
                    <button type="button" onClick={() => iniciarEdicao(p)}>Editar</button>
                    <button type="button" className="perigo" onClick={() => excluir(p)}>Excluir</button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
      <Rodape />
    </>
  );
}

export default Gestao;
