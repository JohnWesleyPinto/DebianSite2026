# Documentação de Infraestrutura - Docker em Produção (Front-ends)

Este documento descreve a infraestrutura de containerização de produção desenvolvida para as aplicações front-end do DebianDay.

---

## Arquitetura de Servidor (Host Nginx + Node Docker)

Para otimizar os recursos do servidor e manter a separação de responsabilidades, **não rodamos Nginx dentro dos containers**. 
Em vez disso:
1. O servidor host principal executa o Nginx diretamente como proxy reverso.
2. Cada container roda uma imagem leve de **Node.js (Alpine)** servindo apenas os arquivos estáticos compilados via `serve` na porta interna `80`.
3. O Nginx no host recebe as requisições públicas (portas 80/443) e as direciona via proxy reverso para as respectivas portas dos containers Docker rodando no host.

---

## Mapeamento de Portas e Repositórios

| Aplicação | Repositório | Porta Interna | Porta no Host | Método de Serviço |
| :--- | :--- | :---: | :---: | :--- |
| **Check-in Front-end** | `sistema-checkin-debianday-front-end` | `80` | `8083` | Node.js + `serve` (Vite dist) |
| **Website Front-end** | `debianday-site-front-End` | `80` | `8084` | Node.js + `serve` (Vite dist/public) |

---

## Detalhes de Configuração

### 1. Sistema de Check-in (`sistema-checkin-debianday-front-end`)

O container compila a aplicação SPA React e serve o diretório `dist`:

* **`Dockerfile`**:
  - Compila a aplicação Vite usando `npm run build`.
  - Copia o diretório `dist` para um estágio limpo de Node Alpine.
  - Instala o pacote global `serve` e roda o comando `serve -s dist -l 80`.
* **`docker-compose.prod.yml`**:
  - Constrói a imagem localmente.
  - Nomeia o container como `checkin_frontend_prod`.
  - Mapeia a porta `8083` do host para a porta `80` do container.

### 2. Website do Evento (`debianday-site-front-End`)

O container copia as configurações do repositório (incluindo patches de dependências como `wouter`), compila os assets estáticos do Vite e serve o diretório `dist/public`:

* **`Dockerfile`**:
  - Instala o `pnpm` globalmente e copia a pasta `patches/` (obrigatória para aplicar correções de dependências na instalação).
  - Executa a instalação de dependências e roda `pnpm run build` (gerando os assets estáticos em `dist/public`).
  - Copia apenas o diretório `dist/public` para a imagem de produção.
  - Instala o pacote global `serve` e inicia a execução com `serve -s dist/public -l 80`.
* **`docker-compose.prod.yml`**:
  - Constrói o container e o nomeia como `debianday_site_prod`.
  - Mapeia a porta `8084` do host para a porta `80` do container.
  - Não depende de banco de dados ou variáveis de ambiente em tempo de execução, já que atua puramente como servidor estático do build final.

---

## Comandos Úteis de Gerenciamento

Execute os comandos a partir da raiz de cada respectivo repositório:

### Compilar a Imagem
```bash
docker compose -f docker-compose.prod.yml build
```

### Iniciar o Container em Segundo Plano
```bash
docker compose -f docker-compose.prod.yml up -d
```

### Parar e Remover o Container
```bash
docker compose -f docker-compose.prod.yml down
```

### Visualizar Logs de Execução
```bash
docker logs <nome_do_container>
# Exemplo: docker logs checkin_frontend_prod
```

---

## Exemplo de Configuração do Nginx (Host)

Para integrar os containers com o Nginx do seu servidor principal, adicione blocos semelhantes aos seguintes no seu arquivo de configuração do Nginx (ex: `/etc/nginx/sites-available/default`):

```nginx
# Proxy reverso para o Sistema de Check-in
server {
    listen 80;
    server_name checkin.debianday.com.br; # Substitua pelo seu domínio

    location / {
        proxy_pass http://127.0.0.1:8083;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

# Proxy reverso para o Website Principal
server {
    listen 80;
    server_name debianday.com.br; # Substitua pelo seu domínio

    location / {
        proxy_pass http://127.0.0.1:8084;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```
