# 🐧 Debian Day João Pessoa — Website Oficial

> [!NOTE]
> 🔓 **Software Livre e de Código Aberto (FOSS):** Este é um projeto de **Software Livre**, desenvolvido sob a filosofia da comunidade Debian e totalmente alinhado com as diretrizes da **Debian Free Software Guidelines (DFSG)**. Você é livre para estudar, modificar, redistribuir e utilizar este código para qualquer finalidade.

Bem-vindo ao repositório oficial do site do **Debian Day João Pessoa**, a celebração oficial dos 32 anos do Projeto Debian em João Pessoa - PB. O evento reúne entusiastas, desenvolvedores, estudantes e profissionais de tecnologia para palestras, oficinas de instalação, workshops e muito networking voltado ao Software Livre.

Este projeto foi desenvolvido utilizando uma arquitetura moderna baseada em **React 19 + Tailwind CSS 4 + Express 4 + tRPC 11 + PostgreSQL (Drizzle ORM)** com autenticação robusta, painel administrativo e sistema de credenciamento integrado para o dia do evento.

---

## 🚀 Tecnologias Utilizadas

### Frontend
- **React 19** e **TypeScript**
- **Tailwind CSS 4** para estilização moderna e ágil
- **Wouter** para roteamento de cliente extremamente leve
- **tRPC React Client** para comunicação tipada ponta a ponta
- **Framer Motion** para micro-animações premium e transições suaves
- **Radix UI** primitives & **Lucide Icons** para componentes acessíveis e elegantes
- **Sonner** para notificações e alertas em tempo real (toast)

### Backend
- **Node.js (tsx)** + **Express 4**
- **tRPC 11** para expor APIs totalmente tipadas de ponta a ponta (Type-safe RPC)
- **PostgreSQL** como banco de dados relacional principal
- **Drizzle ORM & Drizzle Kit** para modelagem, schema design e migrações eficientes
- **Jose** e **Cookie** para gerenciamento seguro de sessões JWT via HTTP-Only cookies
- **Nodemailer** para disparos de e-mail assíncronos (ingressos) com templates HTML

---

## 🌐 Funcionalidades Principais

Para uma documentação de funcionalidades ainda mais detalhada, consulte o arquivo [FUNCIONALIDADES.md](./FUNCIONALIDADES.md).

### 1. Páginas Públicas
- **Página Inicial (`/`):** Carrossel Hero dinâmico com fotos gerenciadas pelo administrador, seção sobre o Debian e o evento, listagem categorizada de patrocinadores, carrossel com rolagem infinita contínua de logotipos e chamada de inscrição chamativa.
- **Programação (`/agenda`):** Visualização organizada da grade de palestras e atividades ordenadas cronologicamente.
- **Patrocinadores (`/patrocinadores`):** Lista detalhada dos apoiadores com informações de contato.
- **Organização (`/organizacao`):** Exibição estruturada do comitê com foto, atribuição de cargo e link para LinkedIn (DebianJP, Organizadores e Voluntários).

### 2. Formulário de Inscrição Inteligente (`/registration`)
- Coleta de dados com validações robustas (Nome, E-mail padrão RFC 5322, CPF e Celular com máscaras automáticas).
- **Opção de Camisa Condicional:** Ativada dinamicamente pelo administrador, permitindo ao usuário escolher a compra do tamanho oficial com exibição automática de mockup.
- **Geração de Ingresso:** Salva a inscrição, cria um **Ticket Hash de 12 caracteres** único, envia um e-mail de boas-vindas assíncrono com o ingresso estilizado e apresenta a tela de sucesso para cópia rápida do código.

### 3. Diretório de Inscritos (`/inscritos`)
- Galeria de rede social e networking visível apenas para usuários autenticados.
- Filtro responsivo premium (tabela detalhada no desktop e grid vertical de cartões no mobile) com ocultação total de e-mails, celulares e hashes por privacidade (em conformidade com a LGPD).

### 4. Controle de Credenciamento / Check-in (`/credenciamento`)
- Sistema dedicado aos recepcionistas do evento.
- Suporta check-in por digitação do **Ticket Hash** ou por busca em tempo real com filtros rápidos de nome/empresa.
- Adaptado para uso móvel avançado com alvos de toque de largura total (**Full-width Tap Targets**).

### 5. Painel Admin (`/admin`) e Sysadmin (`/sysadmin`)
- **Admin:** Métricas operacionais em tempo real, gerenciamento de slides (título, subtítulo, uploads locais ou S3), toggle da camisa de inscrição (com upload de mockup) e listagem de inscritos com hashes protegidos.
- **Sysadmin:** Controle absoluto, alteração de permissões de usuários inline, cadastro manual de novos organizadores, edição de métricas falsas/reais de marketing e auditoria em tempo real dos logs capturados do servidor e do navegador.

---

## 📁 Estrutura de Diretórios do Projeto

```
debiandayjp-site/
├── client/                     # Aplicação Frontend (React 19 + Vite)
│   ├── public/                 # Favicon, robots.txt e arquivos estáticos leves
│   ├── src/
│   │   ├── components/         # Componentes reutilizáveis de UI (shadcn/ui e carrosséis)
│   │   ├── contexts/           # Contexto global (ex: Tema)
│   │   ├── hooks/              # Custom React Hooks
│   │   ├── lib/trpc.ts         # Bindings do tRPC React Client
│   │   ├── pages/              # Páginas e views do sistema
│   │   ├── App.tsx             # Roteamento e layout geral
│   │   ├── index.css           # Estilos globais e tokens de CSS
│   │   └── main.tsx            # Inicialização e Providers globais
├── drizzle/                    # Esquemas e controle de banco de dados
│   ├── schema.ts               # Estrutura das tabelas PostgreSQL
│   └── migrations/             # Arquivos SQL gerados automaticamente
├── server/                     # Servidor Backend (Express + tRPC)
│   ├── db.ts                   # Helpers de conexão e queries usando Drizzle
│   ├── routers.ts              # Endpoints e regras de tRPC do Backend
│   ├── storage.ts              # Utilitários de upload e persistência local/S3
│   └── index.ts                # Inicialização e middlewares do servidor Express
├── shared/                     # Código compartilhado entre cliente e servidor
│   ├── const.ts                # Constantes compartilhadas
│   └── types.ts                # Interfaces TypeScript de domínio
├── .env                        # Variáveis de ambiente locais (não versionado)
├── .env.example                # Modelo de exemplo de variáveis de ambiente
├── setup.sh                    # Script de setup automático para Ubuntu
└── package.json                # Gerenciamento de scripts e dependências do Node
```

---

## 🔧 Configuração e Instalação Rápida (Ubuntu)

Para um guia completo sobre troubleshooting e outras distribuições, consulte o [SETUP_GUIDE.md](./SETUP_GUIDE.md).

### 1. Clonar e Inicializar
```bash
git clone <url-do-repositorio>
cd debiandayjp-site
```

### 2. Rodar o Script de Setup
Este script instala o Node.js, pnpm, PostgreSQL e as dependências:
```bash
bash setup.sh
```

### 3. Configurar o Banco de Dados (PostgreSQL)
Conecte no terminal do Postgres:
```bash
sudo -u postgres psql
```
No prompt interativo do `psql`, crie o usuário e o banco de dados rodando:
```sql
CREATE USER debiandayjp WITH PASSWORD 'sua_senha_segura';
CREATE DATABASE debiandayjp_db OWNER debiandayjp;
GRANT ALL PRIVILEGES ON DATABASE debiandayjp_db TO debiandayjp;
\q
```

### 4. Configurar as Variáveis de Ambiente
Copie o arquivo `.env.example` para `.env`:
```bash
cp .env.example .env
```
Abra o `.env` e edite as credenciais do banco e chaves JWT:
```env
DATABASE_URL=postgresql://debiandayjp:sua_senha_segura@localhost:5432/debiandayjp_db
JWT_SECRET=coloque_uma_hash_jwt_segura_de_pelo_menos_32_caracteres
```

### 5. Executar Migrações do Banco
Rode as migrações para inicializar todas as tabelas no Postgres:
```bash
npm run db:push
```

### 6. Executar o Servidor em Desenvolvimento
```bash
npm run dev
```
Acesse o site em: **[http://localhost:3000](http://localhost:3000)**

---

## ⚙️ Scripts Disponíveis

No arquivo `package.json` você encontrará os seguintes scripts úteis:

- `npm run dev` — Inicializa o servidor backend com carregamento rápido e reinicialização automática (`tsx watch`).
- `npm run db:push` — Cria a definição dos schemas com o Drizzle e aplica as migrações pendentes.
- `npm run build` — Compila a aplicação frontend e backend para implantação de produção.
- `npm run start` — Inicializa o servidor Express em modo de produção a partir do diretório `/dist`.
- `npm run check` — Executa checagem de tipos do TypeScript (`tsc --noEmit`).
- `npm run format` — Formata todos os arquivos do repositório utilizando o Prettier.
- `npm run test` — Executa a suíte de testes unitários com Vitest.

---

## ⚠️ Diretrizes e Boas Práticas de Desenvolvimento

### 1. Tratamento de Mídias e Arquivos de Imagem
**NUNCA** guarde arquivos ou mídias pesadas na pasta `client/public/` ou `client/src/assets/`, pois isso pode causar lentidões de deploy. Use os fluxos de upload do sistema (S3 ou fallback local `/uploads`) configurados nativamente.

### 2. Autenticação e Sessões JWT
O backend gerencia tokens JWT de forma segura em cookies HTTP-Only. No frontend, utilize o hook `useAuth()` para obter as informações do usuário ativo, se está logado (`isAuthenticated`) ou para disparar o `logout()`. Não implemente ou leia cookies diretamente no cliente.

### 3. Gerenciamento de Dados com o tRPC
- Use sempre `trpc.*.useQuery/useMutation` para comunicação com o backend — nunca utilize fetch/Axios puros fora da infraestrutura.
- Use **atualizações otimistas** (Optimistic Updates) para mudanças instantâneas na tela do usuário (como marcação de presenças, exclusões rápidas), implementando a lógica em `onMutate` com reversão caso ocorra erro (`onError`).
- Chame a invalidação do cache (`trpc.useUtils().feature.invalidate()`) em operações de sucesso (`onSuccess`) quando necessário.

### 4. Layout Responsivo e Acessibilidade
- Mantenha anéis de foco visíveis no teclado para elementos interativos.
- Desenhe mobile-first usando os breakpoints de visualização do Tailwind para manter a fluidez em qualquer tamanho de tela.
- Use **alvos de toque de tamanho apropriado** (mínimo de 44px de largura/altura) para botões operacionais no celular.

---

## 🔓 Software Livre e Licenciamento (FOSS)

Este projeto é desenvolvido orgulhosamente como **Software Livre**, em perfeita harmonia com os princípios de transparência, soberania tecnológica e compartilhamento de conhecimento do **Projeto Debian** e da **Free Software Foundation (FSF)**.

O código-fonte deste repositório está integralmente licenciado sob a **[Licença MIT](./LICENSE)**, uma licença altamente permissiva e amplamente aprovada pela Open Source Initiative (OSI) e compatível com a Definição de Software Livre da FSF.

Ao utilizar este software, você tem asseguradas as quatro liberdades fundamentais:
1. **Liberdade 0:** Executar o programa para qualquer propósito.
2. **Liberdade 1:** Estudar como o programa funciona e adaptá-lo às suas necessidades.
3. **Liberdade 2:** Redistribuir cópias para ajudar outras pessoas.
4. **Liberdade 3:** Melhorar o programa e publicar suas melhorias, para que toda a comunidade se beneficie.

A cópia integral dos termos de uso está disponível no arquivo [LICENSE](./LICENSE) na raiz deste repositório.

### 🔤 Fontes Externas Open Source Utilizadas

Este projeto adota tipografias modernas e licenciadas de forma livre e gratuita:
* **[Inter](https://github.com/rsms/inter):** Desenvolvida por Rasmus Andersson, licenciada sob a **SIL Open Font License 1.1 (OFL)**. Utilizada como fonte principal (`sans-serif`) para alta legibilidade e excelente renderização de dados e formulários.
* **[Poppins](https://github.com/itfoundry/poppins):** Desenvolvida pelo Indian Type Foundry (Jonny Pinhorn), licenciada sob a **SIL Open Font License 1.1 (OFL)**. Utilizada como fonte de exibição (`display`) para títulos e cabeçalhos geométricos e chamativos.
