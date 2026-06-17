# 🐧 Debian Day Paraíba 2026 — Ecossistema de Software

Este é o repositório central do ecossistema de software desenvolvido para apoiar o **Debian Day Paraíba 2026**. O projeto integra portais públicos, painéis administrativos de credenciamento e uma API centralizada robusta para gerenciar inscrições, atividades, geração de ingressos e controle de acesso (check-in/out) em tempo real durante o evento.

Como um projeto da comunidade Debian, todo o ecossistema é **código aberto (Open Source)**, alinhado com a filosofia de Software Livre e licenciado sob os termos da **Licença MIT**.

---

## 🏛️ Estrutura do Ecossistema

O sistema adota uma arquitetura modular composta por três projetos/microsserviços principais:

```mermaid
graph TD
    subgraph Frontend Público
        A["debianday-site-front-End (Porta 5000)"]
    end

    subgraph Painel Administrativo / Participante
        B["sistema-checkin-debianday-front-end (Porta 3000)"]
    end

    subgraph API Central (Spring Boot)
        C["sistema-checkin-debianday-api (Porta 8080)"]
    end

    subgraph Bancos de Dados
        D[PostgreSQL local: debiandayjp_db <br> Porta 5432]
        E[PostgreSQL central: checkindb <br> Porta 5433]
    end

    A -- "Cadastro/Login (tRPC Proxy)" --> C
    A -- "Persistência Local (Drizzle)" --> D
    B -- "Consumo de API / Scanner (Axios/React Query)" --> C
    C -- "Gestão do Evento e Check-ins" --> E
    A -. "Redireciona para Painel" .-> B
    B -. "Redireciona para Site ao Sair" .-> A
```

### 1. [Portal Principal e Landing Page (debianday-site-front-End)](./debianday-site-front-End/)
* **Propósito**: Landing page do evento contendo o cronograma público, palestrantes, patrocinadores e inscrições dos participantes.
* **Tecnologias**: React 19 (Vite), Tailwind CSS 4, Wouter, Express.js (BFF), tRPC 11 e Drizzle ORM.
* **Banco de Dados**: PostgreSQL local (`debiandayjp_db` na porta `5432`).
* **Porta de Execução**: `5000`.

### 2. [Painel de Check-in e Administração (sistema-checkin-debianday-front-end)](./sistema-checkin-debianday-front-end/)
* **Propósito**: Painel para visualização de ingressos, inscrições em salas e credenciamento presencial via leitura de QR Code usando a câmera.
* **Tecnologias**: React (Vite), TanStack Router & Query, Zustand e Tailwind CSS.
* **Porta de Execução**: `3000`.

### 3. [API Central de Negócios (sistema-checkin-debianday-api)](./sistema-checkin-debianday-api/)
* **Propósito**: O motor transacional do evento. Gerencia autenticação via JWT, emissão de ingressos, limite de salas e logs de auditoria de check-in.
* **Tecnologias**: Java 21, Spring Boot 4, Spring Security + JWT, Hibernate/JPA, ZXing (QR Code) e OpenPDF (Geração de PDFs).
* **Banco de Dados & Cache**: PostgreSQL central (`checkindb` na porta `5433`) e Redis (porta `6379`).
* **Porta de Execução**: `8080`.

---

## 🛠️ Como Executar o Projeto Localmente

### Pré-requisitos
* **Docker** e **Docker Compose** instalados e em execução.
* **Node.js (v20+)** configurado em seu ambiente de desenvolvimento.
* Gerenciador de pacotes **npm** configurado globalmente (ou **pnpm** se preferir).
* **Java 21** (JDK 21) instalado e configurado no seu path (`JAVA_HOME`).
* **PostgreSQL** instalado localmente no host (escutando na porta padrão `5432`) para o Portal Público.

---

### Execução Passo a Passo

#### 🟢 Parte 1: API Central de Negócios (Java Backend)
Esta API requer uma instância do banco de dados PostgreSQL e do cache Redis ativos em segundo plano.

1. **Subir os serviços de infraestrutura (Banco e Cache)**:
   Acesse a pasta da API e suba os containers definidos no Docker Compose:
   ```bash
   cd sistema-checkin-debianday-api
   docker-compose up -d
   ```
   *Nota: O PostgreSQL será exposto no host na porta `5433` (com o banco `checkindb`, usuário `postgres` e senha `password`), e o Redis rodará na porta `6379`.*

2. **Iniciar o servidor Spring Boot**:
   Com os containers do docker em execução, inicialize o backend com o Maven Wrapper:
   ```bash
   ./mvnw spring-boot:run
   ```
   *(No Windows, utilize `mvnw.cmd spring-boot:run`)*.
   *A API estará ativa em `http://localhost:8080`.*

---

#### 🔵 Parte 2: Portal Principal e Landing Page (Site)
O portal principal gerencia as inscrições iniciais e se comunica com o banco de dados PostgreSQL do seu computador.

1. **Criar o Banco de Dados Local**:
   No terminal ou através do seu gerenciador do PostgreSQL, crie o banco local:
   ```sql
   CREATE DATABASE debiandayjp_db;
   ```

2. **Configurar o Ambiente**:
   Navegue até a pasta do portal e crie o arquivo `.env`:
   ```bash
   cd debianday-site-front-End
   cp .env.example .env
   ```
   Abra o `.env` e configure o `DATABASE_URL` com as suas credenciais do Postgres e ajuste o `JWT_SECRET`:
   ```env
   DATABASE_URL=postgresql://seu_usuario:sua_senha@localhost:5432/debiandayjp_db
   JWT_SECRET=sua_chave_secreta_aleatoria_com_mais_de_32_caracteres
   PORT=5000
   ```

3. **Instalar Dependências**:
   ```bash
   npm install
   ```

4. **Sincronizar Schemas do Banco de Dados (Drizzle)**:
   Aplique as migrações necessárias para criar as tabelas locais no banco:
   ```bash
   npm run db:push
   ```

5. **Executar o Portal**:
   ```bash
   npm run dev
   ```
   *O portal público estará rodando em `http://localhost:5000`.*

---

#### 🟡 Parte 3: Painel de Check-in e Administração (Frontend)
O painel administrativo consome os recursos da API Java iniciada na Parte 1.

1. **Configurar Variáveis de Ambiente**:
   Navegue até a pasta do painel:
   ```bash
   cd sistema-checkin-debianday-front-end
   ```
   Verifique se existe um arquivo `.env` configurado com a URL da API Java:
   ```env
   VITE_API_URL=http://localhost:8080/api
   ```

2. **Instalar Dependências**:
   ```bash
   npm install
   ```

3. **Iniciar o Painel**:
   ```bash
   npm run dev
   ```
   *O Painel de Check-in estará acessível no seu navegador em `http://localhost:3000`.*

---

## 👥 Colaboradores

Abaixo estão os desenvolvedores que tornaram este projeto realidade:

* **John Wesley**
* **Lucas Ramalho**

---

## 🤝 Como Contribuir

Contribuições de todos os níveis de experiência são muito bem-vindas! Siga as diretrizes abaixo para colaborar:

1. **Faça um Fork** do projeto.
2. Crie uma **Branch** para sua funcionalidade ou correção:
   ```bash
   git checkout -b feature/sua-feature
   ```
3. Faça o **Commit** de suas alterações com mensagens claras e descritivas:
   ```bash
   git commit -m "feat: adiciona funcionalidade x ao leitor de qr code"
   ```
4. Envie as alterações para o seu repositório:
   ```bash
   git push origin feature/sua-feature
   ```
5. Abra um **Pull Request (PR)** detalhando o que foi feito.

---

## 🔓 Licença

Este projeto é um **Software Livre e de Código Aberto** desenvolvido pela comunidade do **Debian Day Paraíba 2026**. 

O código-fonte está licenciado sob a **[Licença MIT](./LICENSE)**, garantindo a liberdade de uso, modificação, distribuição e sublicenciamento do código para qualquer fim comercial ou privado, desde que mantidos os avisos de direitos autorais originais.

Consulte o arquivo [LICENSE](./LICENSE) para ver o texto completo dos termos da licença.
