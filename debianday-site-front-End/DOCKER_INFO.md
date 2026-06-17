# Instruções do Docker — Portal Público (Porta 5000)

Este diretório contém a configuração para empacotar e executar o portal público (landing page + servidor Express BFF) utilizando Docker e Docker Compose.

---

## ⚙️ Configuração do Ambiente

O container precisa de variáveis de ambiente configuradas para funcionar corretamente (conexão com o banco de dados PostgreSQL e envio de e-mails via SMTP).

Crie um arquivo `.env` neste diretório baseando-se no `.env.example` e certifique-se de configurar as seguintes variáveis principais:
* `DATABASE_URL`: URL de conexão do PostgreSQL (ex: `postgresql://user:pass@host:port/dbname`).
* `JWT_SECRET`: Chave secreta para assinatura dos tokens JWT.
* `PORT`: Definido como `5000` (porta padrão do sistema).

---

## 🛠️ Como Construir e Executar

### Opção 1: Usando Docker Compose (Recomendado)

O arquivo [docker-compose.prod.yml](file:///home/john/Desktop/ESTUDO_PESSOAL/SiteDebianDay2026/debianday-site/debianday-site-front-End/docker-compose.prod.yml) mapeia a porta interna `5000` do container para a porta `5000` do host.

1. **Subir o container**:
   ```bash
   docker compose -f docker-compose.prod.yml up --build -d
   ```
2. **Parar o container**:
   ```bash
   docker compose -f docker-compose.prod.yml down
   ```

### Opção 2: Usando comandos do Docker CLI diretamente

Se preferir não usar o Compose, você pode construir e rodar a imagem manualmente:

1. **Construir a imagem**:
   ```bash
   docker build -t debianday-site-prod .
   ```
2. **Executar o container** (passando o arquivo `.env` para as variáveis de ambiente):
   ```bash
   docker run -d \
     --name debianday_site_prod \
     --env-file .env \
     -p 5000:5000 \
     --restart always \
     debianday-site-prod
   ```

---

## 🔍 Detalhes da Imagem Docker

A imagem utiliza um processo de build multi-stage baseado na imagem oficial de Node.js v20 rodando em Alpine Linux (`node:20-alpine`):
* **Fase 1 (`build`)**: Instala o `pnpm`, copia os arquivos fonte, resolve as dependências, e roda o `pnpm run build` gerando os arquivos transpilados da aplicação no diretório `/app/dist`.
* **Fase 2 (final)**: Copia apenas os arquivos necessários (`dist`, `package.json` e `node_modules`) reduzindo drasticamente o tamanho final da imagem e a superfície de vulnerabilidades. Expõe a porta `5000` e inicia o servidor com `node dist/index.js`.
