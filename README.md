# Vertex

Plataforma web de estágios que conecta estudantes e empresas por compatibilidade de habilidades.

> **Status do projeto:** em desenvolvimento ativo. Estrutura de arquivos, endpoints e telas podem sofrer alterações até a conclusão da migração completa para React.

## O que é o projeto

O Vertex é uma aplicação full-stack com back-end em Node.js, Express e MySQL, organizado em camadas (`src/routes`, `src/controllers`, `src/services`, `src/repositories` e `src/realtime`). A autenticação usa JWT armazenado em cookie `httpOnly`, com controle de acesso por perfil (`aluno` e `empresa`), e as notificações chegam ao navegador em tempo real via Server-Sent Events (SSE).

No front-end em React (`frontend/`), já estão implementados o fluxo de autenticação e as telas do aluno: feed de vagas com busca, filtros e cálculo de compatibilidade, detalhe da vaga, acompanhamento e retirada de candidaturas, vagas salvas, perfil editável com habilidades e portfólio de projetos, além da central de notificações.

O fluxo da empresa ainda opera nas páginas legadas (`view/` e `public/`) e será migrado para o front-end em React nas próximas etapas.

## Problema que resolve

Estudantes costumam se candidatar sem saber se atendem aos requisitos técnicos da vaga, enquanto empresas recebem currículos fora de padrão e difíceis de comparar. No Vertex, o aluno monta um perfil estruturado com habilidades e projetos, e o sistema calcula automaticamente a compatibilidade dele com as habilidades obrigatórias de cada vaga aberta.

## Tecnologias utilizadas

Back-end:
- Node.js 24
- Express 5
- MySQL com `mysql2`
- `jsonwebtoken` e `cookie-parser`
- `bcrypt`
- `dotenv`
- Server-Sent Events (SSE)

Front-end:
- React 19
- Vite 6
- React Router 7
- Tailwind CSS 4
- `lucide-react` e `simple-icons`

## Como executar localmente

### Pré-requisitos

- Node.js (versão 24 recomendada, conforme o `package.json`)
- MySQL 8 em execução local

### Passo a passo

1. Clone o repositório e entre na pasta do projeto:

```bash
git clone https://github.com/freiree7/plataforma-estagio.git
cd plataforma-estagio
```

2. Importe o esquema inicial localizado em `database/plataforma-estagio.sql`:

```bash
mysql -u seu_usuario -p < database/plataforma-estagio.sql
```

Quando a API sobe, `database/mysql.js` também garante as colunas e tabelas mais recentes e popula a lista base de habilidades.

3. Copie `.env.example` para `.env` na raiz do repositório e preencha os valores locais conforme a seção de variáveis de ambiente.

4. Instale as dependências e inicie o back-end na raiz:

```bash
npm install
npm start
```

A API sobe em `http://localhost:3000`.

5. Em outro terminal, instale as dependências e inicie o front-end em `frontend/`:

```bash
cd frontend
npm install
npm run dev
```

A interface em React fica disponível em `http://localhost:5173`. O servidor do Vite já faz proxy de `/api` e `/uploads` para `http://localhost:3000`.

## Variáveis de ambiente

Modelo baseado em `.env.example`, sem credenciais reais:

```env
PORT=3000
NODE_ENV=development

JWT_SECRET=substitua_por_uma_chave_segura

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=sua_senha_local
DB_NAME=vertex_dev
DB_PORT=3306
```

`PORT` e `NODE_ENV` definem a porta HTTP e o ambiente de execução da API. `JWT_SECRET` assina os tokens de sessão gravados nos cookies `httpOnly`. As variáveis `DB_*` configuram a conexão do pool com o MySQL; `DB_NAME` deve corresponder ao banco usado no import do script SQL.

## Testes

O projeto ainda não tem suíte de testes automatizados (o script `npm test` na raiz mantém o comando padrão vazio). Hoje a verificação antes de subir mudanças é feita com o build do front-end e testes manuais dos fluxos:

```bash
cd frontend
npm run build
```

## Demonstração

Por enquanto, o Vertex roda apenas localmente.

<!-- Espaço reservado para prints das telas principais (Login, Home do Aluno, Detalhe da Vaga, Perfil e Notificações) -->

*Capturas de tela serão adicionadas aqui em breve.*

## Limitações conhecidas

- O fluxo da empresa ainda está nas páginas legadas (`view/` e `public/`) e aguarda migração para o front-end em React.
- Não existe suíte de testes automatizados (unitários ou de integração).
- As notificações em tempo real dependem de um `EventBus` em memória dentro do processo Node. Ainda falta uma fila dedicada ou Redis Pub/Sub para distribuir eventos entre múltiplas instâncias e suportar altos volumes.
- A busca e os filtros de vagas rodam em memória no front-end, sem paginação na API nem índice `FULLTEXT` no MySQL.
- As imagens enviadas no portfólio de projetos ficam salvas em disco local (`uploads/`), sem integração com Object Storage como S3 ou Cloudflare R2.
- Ainda não há rate limiting nas rotas de autenticação e criação de recursos, nem configuração de Docker Compose para subir banco, API e front-end em containers.
