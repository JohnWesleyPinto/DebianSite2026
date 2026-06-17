# Sistema de Check-in DebianDay - API

Este repositório contém a API (backend) do Sistema de Check-in para o DebianDay, desenvolvida para gerenciar participantes, ingressos, credenciamento, atividades (palestras/minicursos) e o fluxo de check-in em tempo real.

O projeto é de código aberto e está licenciado sob a [Licença MIT](../LICENSE).

## Tecnologias Utilizadas

A API foi desenvolvida utilizando modernas tecnologias do ecossistema Java/Spring:
- **Java 21**
- **Spring Boot 4.x** (Spring Security, Spring Data JPA, Spring Web)
- **PostgreSQL** (Banco de dados relacional principal)
- **Redis** (Gerenciamento de cache e sessões de acesso)
- **JWT (JSON Web Tokens)** (Autenticação e autorização sem estado)
- **ZXing** (Geração de QR Codes de ingressos e atividades)
- **OpenPDF** (Geração e exportação dos ingressos em formato PDF)
- **Maven** (Gerenciador de dependências e build)

---

## Como Executar o Projeto Localmente

### Pré-requisitos
Para rodar a API localmente, você precisará de:
- **Java 21** ou superior instalado e configurado no `JAVA_HOME`.
- **Docker** e **Docker Compose** instalados (para subir o PostgreSQL e o Redis facilmente).

### Passo 1: Subir os Serviços de Infraestrutura
A API depende do PostgreSQL e Redis. Você pode iniciá-los em segundo plano usando o Docker Compose na pasta raiz da API:
```bash
docker compose up -d
```
Isso iniciará:
- **PostgreSQL** na porta `5432` (banco de dados: `checkindb`, usuário: `postgres`, senha: `password`).
- **Redis** na porta `6379`.

### Passo 2: Executar a API Spring Boot
Com os serviços no Docker ativos, você pode inicializar a API usando o Maven Wrapper do projeto:
```bash
./mvnw spring-boot:run
```
A API será iniciada na porta padrão `8080` (ou conforme configurado em `src/main/resources/application.yaml`).

### Executando Testes de Integração e Unidade
Para validar se tudo está funcionando corretamente e rodar a suíte de testes do projeto:
```bash
./mvnw test
```

---

## Como Executar em Produção (Docker)

O projeto inclui uma configuração dedicada para empacotar e rodar em ambiente de produção utilizando o `docker-compose.prod.yml`:

```bash
docker compose -f docker-compose.prod.yml up -d --build
```
Esta configuração irá:
1. Compilar e gerar a imagem Docker da API a partir do `Dockerfile`.
2. Iniciar o container da API mapeado para a porta pública `8082` (ou conforme definido no compose de produção).
3. Subir instâncias isoladas do PostgreSQL e Redis com volumes persistentes.

---

## Documentação dos Endpoints

A API expõe endpoints RESTful (v1) protegidos por JWT. A documentação completa dos payloads, parâmetros e respostas está localizada em:

[**Documentação de Endpoints da API**](docs/endpoints.md)

### Resumo dos Principais Endpoints:
* **`/api/auth`**: Cadastro de participantes (`/register`), autenticação (`/login`), atualização de tokens (`/refresh`) e consulta de dados cadastrais (`/me`).
* **`/api/users`**: Gerenciamento de usuários e níveis de acesso (Admin, Organizador, Operador, Participante).
* **`/api/events`**: Criação de eventos e inscrição rápida de participantes com geração de ingressos.
* **`/api/tickets`**: Emissão, listagem, cancelamento, geração de QR Code em formato de imagem e download do ingresso em PDF.
* **`/api/activities`**: Grade de palestras e minicursos, controle de capacidade por atividade e inscrições presenciais (walk-in).
* **`/api/checkins`**: Validação de ingressos na portaria ou nas salas por QR Code (`/scan`) e logs de auditoria de check-in/out.

---

## Licença

Este projeto está sob a licença **MIT**. Veja o arquivo [LICENSE](../LICENSE) na raiz do repositório para obter mais detalhes.
