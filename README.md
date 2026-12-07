Projeto inicial de portfólio pessoal usando NodeJS e Angular Material.


Aluno: gabriel Vinicius da Silva
Curso: Técnico em Informática IFPR, 3º ano
Matéria: Desenvolvimento Web II


Programas utilizados -
NodeJS (versão 24.14.0)
Angular CLI (versão 21.2.13)
npm (versão 11.9.0)

1° Etapa: Criação e esboço inicial do projeto, apenas com uma mensagem de "em produção" no menu inicial e conexão com o servidor.

2° etapa: Página de ínicio e sobre bem descritas, com 4 páginas no total e que podem ser alternadas entre si sem resetar a aba do navegador.

3° etapa: subindo a API no ar, devolvendo JSON dos publicados com content-type e CORS. Anexação do banco de dados.



Início do projeto: 01/06/2026

## API em Node (aula 21)

Uma segunda versao da API, em JavaScript, na pasta `api-node/`.
O contrato de `GET /api/projetos` e o mesmo do `api/projetos.php`.

Como rodar:

    cd api-node
    npm install
    node server.js

A chave JWT é lida de `api-node/.env` por `process.env.JWT_SECRET`. O arquivo `.env` é ignorado pelo Git; use `.env.example` como modelo e defina uma chave longa e privada. A API sobe em http://localhost:3000. Teste com:

    curl -i http://localhost:3000/api/projetos

### Aula 22: a API lê do banco

Antes de subir a API, o MariaDB precisa estar de pé:

```bash
sudo service mariadb start
cd api-node
node server.js
```

Rotas que leem do `dwii_db`:

```bash
curl -i http://localhost:3000/api/projetos
curl -i http://localhost:3000/api/projetos/5
curl -i http://localhost:3000/api/tecnologias
```
### Aula 23: a API cria, altera e apaga

A API em uso e a de `api-node/`. Os arquivos `api/*.php` e `conexao.php` ficam no repositorio como historico do 2o trimestre.

```bash
curl -i -X POST http://localhost:3000/api/projetos -H "Content-Type: application/json" -d '{"nome":"Projeto de teste","ano":2026}'

curl -i -X PUT http://localhost:3000/api/projetos/7 -H "Content-Type: application/json" -d '{"nome":"Projeto de teste (editado)","ano":2026}'

curl -i -X DELETE http://localhost:3000/api/projetos/7
```

### Aula 19 e Atividade 15: gestão de projetos (PHP)

O mesmo endereco `api/projetos.php` decide a operacao pelo verbo HTTP: GET consulta, POST cria, PUT altera e DELETE apaga; o id identifica o registro.
Para a gestao, `GET /api/projetos.php?todos=1` lista publicados e rascunhos; a vitrine pública continua consultando somente os publicados.
A API PHP roda da raiz com `/usr/bin/php -S 0.0.0.0:8000`, e o Angular roda com `cd portfolio-angular && npm install && npx ng serve`.
Se o Codespace mudar de endereco, atualize `urlGestao` e `url` em `portfolio-angular/src/app/projeto.service.ts`.

- Depois de POST/PUT, a gestão chama `carregar()` para obter o estado atual do banco e limpa o formulário, sem F5.
- Depois do DELETE, `filter()` tira o projeto da lista em memória, economizando uma chamada de rede; se outra aba alterar o cadastro, esta lista local pode ficar desatualizada até nova consulta.
- Dois cliques muito rápidos no POST poderiam criar registros repetidos, porque são dois pedidos de criação. O estado `salvando` impede um novo envio enquanto o primeiro não conclui.
- Navegadores fazem pré-voo OPTIONS antes de certos pedidos entre origens para verificar métodos e cabeçalhos autorizados; o PHP responde 204 e anuncia GET, POST, PUT, DELETE e OPTIONS.
- Um link `<a href=".../projetos.php?id=5">Excluir</a>` não substitui o botão: links comuns enviam GET, e apagar exige DELETE. Prova: `curl -i -X DELETE 'http://localhost:8000/api/projetos.php?id=5'` (use um id descartável).

**Polimento pesquisado:** estado de lista vazia e mensagens visíveis de status/erro no componente `gestao`, com `role="status"` e `role="alert"`. Fonte: https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/status_role .

**Ficha de diagnóstico (Atividade 15):** antes, a API PHP só listava publicados e não existia a rota `/gestao`; agora ela possui os quatro verbos, estado de rascunho, formulário validado e mensagens de erro. Não alterei os componentes de Sobre e Contato, pois não são parte da atividade.

### 🎯 Autoavaliação — Atividade 15

Conceito pretendido: A.

- R1 — `api/projetos.php`, linhas 22–106: GET, POST, PUT, DELETE e respostas HTTP.
- R2 — `portfolio-angular/src/app/projeto.service.ts` e `portfolio-angular/src/app/gestao/gestao.ts`: CRUD pelo service.
- R3 — `portfolio-angular/src/app/gestao/gestao.ts` e `gestao.html`: lista atualizada sem F5, formulário e confirmação para excluir.
- R4 — README, seção "Aula 19 e Atividade 15": justificativas das operações.
- R5 — `portfolio-angular/src/app/gestao/gestao.css`, `portfolio-angular/src/index.html` e instruções de execução nesta seção.

### Aula 24: a tranca

A API de Node exige autenticacao para POST, PUT e DELETE. Primeiro, no Codespace com MariaDB instalado e os dados da Aula 16:

```bash
sudo service mariadb start
sudo mariadb dwii_db < sql/usuarios.sql
cd api-node
npm install
node criar-usuario.js SEU_EMAIL SUA_SENHA
node server.js
```

O script cria o usuario com hash bcrypt e nao precisa ficar rodando. Execute-o uma vez por email. **Nao registre a senha real no Git ou neste README**. Para usar os curl, em outro terminal:

```bash
curl -i -X POST http://localhost:3000/api/login -H 'Content-Type: application/json' -d '{"email":"SEU_EMAIL","senha":"<senha>"}'
# Copie o token retornado, sem publicar seu valor:
TOKEN='COLE_SEU_TOKEN_APENAS_NESTE_TERMINAL'
curl -i http://localhost:3000/api/projetos
curl -i http://localhost:3000/api/tecnologias
curl -i -X POST http://localhost:3000/api/projetos -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d '{"nome":"Projeto teste","ano":2026}'
curl -i -X PUT http://localhost:3000/api/projetos/ID -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d '{"nome":"Projeto teste editado","ano":2026}'
curl -i -X DELETE http://localhost:3000/api/projetos/ID -H "Authorization: Bearer $TOKEN"
```

A validade foi escolhida em **3h**, diferente das 2h do exemplo: da tempo de executar os exercicios sem renovar a cada pouco, mas o acesso ainda vence. O login devolve a **mesma resposta** tanto para email inexistente quanto para senha errada para nao revelar contas cadastradas.

#### Entrega A — rotas e token

| Rota | Verbo | Precisa de token? |
| --- | --- | --- |
| /api/login | POST | Nao |
| /api/projetos | GET | Nao |
| /api/projetos/:id | GET | Nao |
| /api/projetos/todos | GET | Sim |
| /api/projetos | POST | Sim |
| /api/projetos/:id | PUT | Sim |
| /api/projetos/:id | DELETE | Sim |
| /api/tecnologias | GET | Nao |
| /api/tecnologias | POST | Sim |
| /api/tecnologias/:id | PUT | Sim |
| /api/tecnologias/:id | DELETE | Sim |

`GET /api/projetos/todos` devolve publicados e rascunhos somente para quem estiver autenticado. O GET publico continua filtrando somente publicados. O middleware `autenticar` e unico, antes das rotas.

**Por que o SEGREDO em server.js nao serve para producao?** Qualquer pessoa com acesso ao codigo no repositorio pode ler a chave e criar tokens validos. A Aula 29 move a chave para um arquivo `.env` que nao deve entrar no Git. Antes de colocar o sistema online, configure uma chave privada longa e nunca exponha o token.

**O que esta API ainda nao faz:** (1) nao revoga um token antes do fim de sua validade; (2) nao aplica controle de acesso por perfis diferentes, pois so existe o dono.

Os resultados reais de HTTP para os comandos desta aula devem ser registrados após a execução no Codespace, sem expor a senha ou o token.

Uso de IA: auxílio na organização do código das aulas e do README.

### Aula 25: o Portfolio em React

O front novo nasce em `portfolio-react/` (Vite + React), ao lado do Angular. Para rodar:

    cd portfolio-react
    npm install
    npm run dev

A tela abre na porta 5173. A vitrine usa os dados reais da API Node, consultados em `src/Home.jsx`.

A interface usa os componentes `Cabecalho`, `CardProjeto` e `Rodape`; links GitHub so aparecem quando cadastrados. O rodape identifica o autor do portfolio.

### Aula 26: estado, lista e formulario

Os projetos sairam do `App.jsx` e moram em `src/projetos.js`. A tela os desenha com `map`, usando `key={p.id}`.

O formulario de contato (`src/Contato.jsx`) guarda nome, email e mensagem no estado, com `useState`.
Ele ainda nao envia nada: avisa e limpa os campos. O envio de verdade chega com a API.


### Aula 27: React consome a API Node

O componente principal deixa de importar a lista fixa de `src/projetos.js`: agora consulta `GET /api/projetos` com `fetch` dentro de `useEffect` e guarda a resposta em `useState`. A tela apresenta os estados de carregamento, erro e lista vazia.

Configure a URL pública da API no arquivo `portfolio-react/.env.local` (não versionado):

```env
VITE_API_URL=http://localhost:3000
```

O arquivo `.env.example` serve de modelo. No GitHub Codespaces, use a URL encaminhada da porta 3000, por exemplo `https://SEU-CODESPACE-3000.app.github.dev`, sem acrescentar `/api`. A porta da API precisa estar acessível ao navegador. Depois de mudar o arquivo de ambiente, reinicie o Vite.

Como executar em dois terminais:

```bash
# Terminal 1 — API e banco
sudo service mariadb start
cd api-node
npm install
cp .env.example .env
# Defina JWT_SECRET no arquivo .env antes de iniciar a API.
node server.js

# Terminal 2 — React
cd portfolio-react
npm install
cp .env.example .env.local
npm run dev
```

O navegador deve conseguir abrir `VITE_API_URL/` e `VITE_API_URL/api/projetos`. Se a tela informar erro de rede, confira se a API está rodando e se a URL do Codespace está correta. A API já usa CORS; o front não deve tentar acessar o MariaDB diretamente.

### Aula 28: rotas e área de gestão (Entrega B — nível completo)

O React Router separa a vitrine pública (`/`), o login (`/login`) e a gestão protegida (`/gestao`). A autenticação reaproveita `POST /api/login`, salva o JWT em `localStorage` para sobreviver ao F5 e envia `Authorization: Bearer <token>` nas requisições privadas.

A gestão consulta `GET /api/projetos/todos` e oferece cadastro (`POST`), edição (`PUT`) e exclusão (`DELETE`). Os formulários validam os campos essenciais, exibem mensagens de carregamento/erro/sucesso e atualizam a lista sem recarregar a página. Se a API responder 401 (token expirado ou inválido), o token local é removido e a pessoa volta ao login.

Instalação da dependência e execução:

```bash
cd portfolio-react
npm install
npm run dev
```

Rotas:
- `/`: portfólio público, com projetos publicados vindos da API.
- `/login`: autenticação do administrador.
- `/gestao`: área privada de cadastro, edição e exclusão.
- Qualquer caminho desconhecido: página de não encontrado.

**Checklist da Entrega B — nível completo**
- [x] Componentes, props, lista com `map`, estado e formulário controlado (Aulas 25 e 26).
- [x] Dados reais da API via `fetch` e `useEffect`, com carregando, erro e lista vazia (Aula 27).
- [x] React Router com navegação entre páginas públicas e privadas (Aula 28).
- [x] Login integrado à API, token persistido e enviado no cabeçalho Authorization.
- [x] Área de gestão protegida, com cadastro, edição e exclusão.
- [x] Tratamento de token expirado/inválido e mensagens para falhas da API.
- [x] Instruções para executar API e front em terminais separados.

**Autoavaliação — evidências para conferir antes de enviar**
- R1 — `portfolio-react/src/Home.jsx` e `portfolio-react/src/api.js`: consumo de `GET /api/projetos` com `fetch`, `useEffect`, `useState`, carregando e erro.
- R2 — `portfolio-react/src/App.jsx`, `main.jsx` e `RotaPrivada.jsx`: rotas públicas e proteção de `/gestao`.
- R3 — `portfolio-react/src/Login.jsx` e `portfolio-react/src/AuthContext.jsx`: login real, persistência do token e tratamento de credenciais inválidas.
- R4 — `portfolio-react/src/Gestao.jsx`: consulta autenticada, POST, PUT, DELETE, validação e atualização sem F5.
- R5 — esta seção do README: comandos, configuração da URL da API e checklist.

**Testes manuais obrigatórios no Codespace antes da entrega:** abrir `/` com a API ligada e desligada; testar login com senha errada e correta; atualizar `/gestao` com F5; criar, editar e excluir um projeto de teste; testar o acesso a `/gestao` sem token e a resposta após expiração do token. Registrar capturas reais da tela e da aba Network. O GitHub armazena o código, mas não executa o MariaDB/Codespace; portanto, estes testes não são declarados como executados por este commit.

Uso de IA: auxílio na implementação e revisão das Aulas 27 e 28; o aluno deve executar os testes, conferir os resultados e registrar as evidências reais antes da entrega.

### Aula 29: publicação no GitHub Pages

O front React é publicado em:

https://gabrielvinicius745.github.io/portfolio-angular/

O GitHub Pages entrega os arquivos estáticos que ficam em `docs/`, na raiz do repositório. A API Node e o MariaDB continuam no Codespace; o navegador acessa a API pelo endereço configurado em `portfolio-react/.env.local`.

#### Onde mora cada peça

- Front-end React: `portfolio-react/`.
- API Node: `api-node/`.
- Banco de dados e estrutura SQL: `sql/`.
- Arquivos publicados: `docs/`, gerados pelo comando `npm run publicar`.

#### Configuração e publicação

Na pasta `portfolio-react/`, copie o modelo de ambiente e confira a URL encaminhada da porta 3000:

```bash
cp .env.example .env.local
```

O arquivo `.env.local` não deve ser enviado ao Git. Se o endereço do Codespace mudar, atualize `VITE_API_URL` nesse arquivo e gere a publicação novamente. O endereço da API não é uma senha, mas o endereço encaminhado pode mudar quando o Codespace for recriado.

Para gerar os arquivos do site:

```bash
cd portfolio-react
npm install
npm run publicar
cd ..
git add docs portfolio-react README.md
git commit -m "Aula 29: build, pasta docs e o Portfolio publicado no GitHub Pages"
git push
```

O script `publicar` usa o caminho do repositório em `--base`, gera os arquivos em `../docs` e copia `index.html` para `404.html`, para que o roteador consiga tratar endereços como `/gestao` no GitHub Pages.

No GitHub, abra Settings > Pages. Em Build and deployment, selecione Deploy from a branch, escolha `main` e a pasta `/docs`, e salve. Essa configuração é feita uma vez.

#### Com a API e sem a API

| Tela | Com a API ligada | Com a API desligada |
| --- | --- | --- |
| Início / projetos | Consulta os projetos publicados no banco pela API. | Exibe os projetos do arquivo `public/projetos-reserva.json` e informa que está usando uma cópia de reserva. |
| Catálogo | Consulta as tecnologias ativas pela API. | Exibe as tecnologias de `public/tecnologias-reserva.json` e informa que está usando uma cópia de reserva. |
| Gestão | Permite consultar, cadastrar, editar e excluir projetos com autenticação. | Informa que a API está indisponível; as operações de CRUD precisam da API ligada. |

#### O que muda sem publicar novamente

Um novo projeto cadastrado na gestão é salvo no banco pela API. Como o site consulta os dados da API, esse projeto pode aparecer na próxima consulta sem gerar outro build. Já uma alteração no código, no layout ou no CSS não muda os arquivos que já estão em `docs/`: é necessário executar `npm run publicar`, enviar a pasta `docs/` ao Git e aguardar o GitHub Pages atualizar o site.

Antes de apresentar o portfólio, confira o link público, teste a rota `/gestao` digitando o endereço diretamente, teste um endereço inexistente e verifique o comportamento com a API desligada. Para usar a gestão, ligue o banco e a API no Codespace e mantenha a porta 3000 acessível.

Uso de IA: auxílio na implementação e revisão da Aula 29; o aluno deve executar o build, conferir a publicação e realizar os testes no Codespace antes de enviar a entrega.
