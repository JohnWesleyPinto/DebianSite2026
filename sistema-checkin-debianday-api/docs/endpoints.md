# Documentação da API - Sistema Check-in DebianDay

Esta documentação descreve todos os endpoints da API REST (v1) do sistema de Check-in DebianDay, incluindo payloads de requisição, respostas e as novas regras operacionais.

---

## 1. Autenticação (`/api/auth`)

Endpoints para controle de acesso, geração e renovação de tokens JWT.

### Estrutura do Payload do Token (JWT)
O token JWT gerado pelo sistema (Access Token) possui a seguinte estrutura de payload (claims):

```json
{
  "sub": "admin@debianday.com",
  "iat": 1781397014,
  "exp": 1781397914,
  "id": 1,
  "name": "Admin DebianDay",
  "role": "ADMIN"
}
```

* **`sub`**: O e-mail do usuário (subject).
* **`iat`**: Timestamp da data/hora de emissão do token.
* **`exp`**: Timestamp da data/hora de expiração do token.
* **`id`**: O identificador único do usuário no banco de dados.
* **`name`**: O nome do usuário cadastrado.
* **`role`**: O papel/permissão do usuário (ex: `ADMIN`, `ORGANIZER`, `PARTICIPANT`).

---

### `POST /api/auth/login`
Autentica um usuário no sistema.
* **Payload (`LoginRequestDTO`)**:
  ```json
  {
    "email": "maria@example.com",
    "password": "senha_do_usuario"
  }
  ```
* **Resposta Sucesso (200 OK - `LoginResponseDTO`)**:
  ```json
  {
    "token": "accessTokenJwt...",
    "refreshToken": "refreshTokenJwt...",
    "id": 1,
    "email": "maria@example.com",
    "name": "Maria Silva",
    "role": "ADMIN"
  }
  ```

### `POST /api/auth/register`
Endpoint para auto-registro de novos participantes (self-register).
* **Regra de Segurança**: Este endpoint é público, porém sempre força o papel do usuário para `PARTICIPANT` e define a flag `selfRegistered = true` internamente para restringir o acesso a outros recursos do sistema.
* **Payload (`RegisterRequestDTO`)**:
  ```json
  {
    "name": "Maria Silva",
    "email": "maria@example.com",
    "password": "senha_do_usuario",
    "role": "PARTICIPANT",
    "contato": "Contato de Emergência",
    "telefone": "83988887777",
    "cpf": "11122233344",
    "cidade": "João Pessoa"
  }
  ```
* **Resposta Sucesso (201 Created - `LoginResponseDTO`)**:
  ```json
  {
    "token": "accessTokenJwt...",
    "refreshToken": "refreshTokenJwt...",
    "id": 1,
    "email": "maria@example.com",
    "name": "Maria Silva",
    "role": "PARTICIPANT"
  }
  ```
* **Resposta Erro (400 Bad Request)**: Retorna a mensagem de validação ou erro (ex: CPF/E-mail duplicado).

### `POST /api/auth/refresh`
Gera um novo `AccessToken` utilizando o `RefreshToken`.
* **Payload**:
  ```json
  {
    "refresh_token": "refreshTokenJwt..."
  }
  ```
* **Resposta Sucesso (200 OK - `LoginResponseDTO`)**:
  ```json
  {
    "token": "newAccessTokenJwt...",
    "refreshToken": "newRefreshTokenJwt...",
    "id": 1,
    "email": "maria@example.com",
    "name": "Maria Silva",
    "role": "PARTICIPANT"
  }
  ```
* **Resposta Erro (401 Unauthorized)**: Refresh token expirado ou inválido.

### `GET /api/auth/me`
Retorna os dados cadastrais do usuário autenticado a partir do contexto de segurança.
* **Resposta Sucesso (200 OK - `UserResponseDTO`)**:
  ```json
  {
    "id": 1,
    "name": "Maria Silva",
    "email": "maria@example.com",
    "role": "PARTICIPANT",
    "createdAt": "2026-06-13T19:00:00",
    "contato": "Contato de Emergência",
    "telefone": "83988887777",
    "cpf": "11122233344",
    "cidade": "João Pessoa"
  }
  ```
* **Resposta Erro (401 Unauthorized)**: Usuário não autenticado.

---

## 2. Usuários (`/api/users`)

Gerenciamento administrativo de usuários.

### `GET /api/users`
Lista todos os usuários cadastrados.
* **Resposta Sucesso (200 OK)**: Lista de `UserResponseDTO`.

### `GET /api/users/me`
Retorna os dados cadastrais do usuário autenticado a partir do contexto de segurança.
* **Resposta Sucesso (200 OK - `UserResponseDTO`)**.
* **Resposta Erro (403 Forbidden)**: Usuário não autenticado.

### `GET /api/users/{id}`
Detalha um usuário específico.
* **Resposta Sucesso (200 OK - `UserResponseDTO`)**.
* **Resposta Erro (404 Not Found)**: Usuário não encontrado.

### `POST /api/users`
Cria um usuário administrativamente.
* **Regra de Segurança**: Restrito a usuários com perfil `ADMIN`. Este endpoint deve ser usado pelo administrador para criar outros usuários com papéis do sistema (`ORGANIZER`, `SUPPORT`, `CREDENCIADOR`, `ADMIN` ou `PARTICIPANT`). Os usuários criados aqui terão a flag `selfRegistered = false` (o que confere aos papéis de staff permissão total no sistema, exceto remoção de entidades).
* **Payload (`UserRequestDTO`)**:
  ```json
  {
    "name": "João Souza",
    "email": "joao@example.com",
    "passwordHash": "$2a$12$...",
    "role": "ORGANIZER",
    "contato": "Contato Admin",
    "telefone": "83999998888",
    "cpf": "22233344455",
    "cidade": "João Pessoa"
  }
  ```
* **Resposta Sucesso (201 Created - `UserResponseDTO`)**.

### `PUT /api/users/{id}`
Atualiza os dados de um usuário existente.
* **Payload (`UserRequestDTO`)**: (mesmos campos do POST)
* **Resposta Sucesso (200 OK - `UserResponseDTO`)**.
* **Resposta Erro (404 Not Found)**: Usuário não encontrado.

### `DELETE /api/users/{id}`
Remove um usuário.
* **Resposta Sucesso (204 No Content)**.
* **Resposta Erro (404 Not Found)**: Usuário não encontrado.

---

## 3. Eventos (`/api/events`)

Gerenciamento de eventos e inscrições.

### `GET /api/events`
Lista todos os eventos cadastrados.
* **Resposta Sucesso (200 OK)**: Lista de `EventResponseDTO`.

### `GET /api/events/{id}`
Detalha um evento específico.
* **Resposta Sucesso (200 OK - `EventResponseDTO`)**.

### `POST /api/events`
Cria um novo evento.
* **Payload (`EventRequestDTO`)**:
  ```json
  {
    "organizerId": 1,
    "title": "DebianDay PB 2026",
    "description": "Encontro anual",
    "location": "UFPB - Campus I",
    "startDateTime": "2026-08-16T08:00:00",
    "endDateTime": "2026-08-16T18:00:00",
    "status": "PUBLISHED"
  }
  ```
* **Resposta Sucesso (201 Created - `EventResponseDTO`)**.

### `PUT /api/events/{id}`
Atualiza as informações de um evento.
* **Payload (`EventRequestDTO`)**: (mesmos campos do POST)
* **Resposta Sucesso (200 OK - `EventResponseDTO`)**.

### `DELETE /api/events/{id}`
Exclui um evento.
* **Resposta Sucesso (204 No Content)**.

### `POST /api/events/{id}/register`
Inscreve o usuário autenticado no evento, gerando automaticamente um ingresso para a categoria padrão disponível.
* **Resposta Sucesso (201 Created - `TicketResponseDTO`)**: Ingresso gerado com status `ISSUED`.
* **Resposta Erro (400 Bad Request)**: Inscrição duplicada ou vagas esgotadas.

### `GET /api/events/{id}/register`
Inscreve o usuário autenticado via requisição GET (útil para links rápidos de inscrição).
* **Resposta Sucesso (200 OK - `TicketResponseDTO`)**.
* **Resposta Erro (400 Bad Request)**.

---

## 4. Ingressos e Categorias (`/api/tickets`)

### `GET /api/tickets`
Lista todos os ingressos emitidos.

### `GET /api/tickets/{id}`
Busca um ingresso pelo seu ID.

### `POST /api/tickets`
Emite manualmente um ingresso para um participante.
* **Payload (`TicketRequestDTO`)**:
  ```json
  {
    "ticketCategoryId": 1,
    "participantId": 2,
    "status": "ISSUED",
    "qrCodePayload": "https://debianday.com.br/confirmar/presenca/entrada/15",
    "purchasedAt": "2026-06-01T10:00:00"
  }
  ```
* **Resposta Sucesso (201 Created - `TicketResponseDTO`)**.

### `PUT /api/tickets/{id}`
Atualiza as informações de um ingresso.
* **Payload (`TicketRequestDTO`)**: (mesmos campos do POST)
* **Resposta Sucesso (200 OK - `TicketResponseDTO`)**.

### `DELETE /api/tickets/{id}`
Cancela/exclui um ingresso.

### `GET /api/tickets/categories`
Lista todas as categorias de ingressos.

### `POST /api/tickets/categories`
Cria uma nova categoria de ingresso vinculada a um evento.
* **Payload (`TicketCategoryRequestDTO`)**:
  ```json
  {
    "eventId": 1,
    "name": "Entrada Geral",
    "price": 0.00,
    "maxCapacity": 200,
    "soldQuantity": 0
  }
  ```
* **Resposta Sucesso (201 Created - `TicketCategoryResponseDTO`)**.

### `PUT /api/tickets/categories/{id}`
Atualiza os limites de uma categoria de ingresso.
* **Payload (`TicketCategoryRequestDTO`)**: (mesmos campos do POST)
* **Resposta Sucesso (200 OK - `TicketCategoryResponseDTO`)**.

### `DELETE /api/tickets/categories/{id}`
Remove uma categoria de ingresso.

### `GET /api/tickets/{id}/pdf`
Gera e faz o download do ingresso em formato PDF.
* **Resposta Sucesso (200 OK)**: Arquivo binário (`application/pdf`) enviado em fluxo contínuo via `StreamingResponseBody`.

### `GET /api/tickets/{id}/qrcode`
Gera e retorna a imagem PNG do QR Code do ingresso.
* **Resposta Sucesso (200 OK)**: Imagem PNG (`image/png`) enviada em fluxo contínuo via `StreamingResponseBody`.

---

## 5. Atividades (`/api/activities`)

### `GET /api/activities`
Lista todas as atividades (palestras/minicursos) cadastradas.

### `GET /api/activities/{id}`
Detalha uma atividade específica.

### `GET /api/activities/{id}/qrcode`
Gera e retorna o QR Code correspondente à atividade.
* **Resposta Sucesso (200 OK)**: Imagem PNG (`image/png`) enviada em fluxo contínuo via `StreamingResponseBody`.

### `POST /api/activities`
Cadastra uma nova atividade no cronograma do evento.
* **Payload (`ActivityRequestDTO`)**:
  ```json
  {
    "eventId": 1,
    "title": "Minicurso Docker",
    "description": "Prática com containers",
    "speaker": "Carlos Oliveira",
    "startDateTime": "2026-08-16T14:00:00",
    "endDateTime": "2026-08-16T17:00:00",
    "location": "Laboratório 3",
    "maxCapacity": 30
  }
  ```
* **Resposta Sucesso (201 Created - `ActivityResponseDTO`)**.

### `PUT /api/activities/{id}`
Atualiza dados da atividade.
* **Payload (`ActivityRequestDTO`)**: (mesmos campos do POST)
* **Resposta Sucesso (200 OK - `ActivityResponseDTO`)**.

### `DELETE /api/activities/{id}`
Remove uma atividade.

### `GET /api/activities/registrations`
Lista todas as inscrições efetuadas nas atividades.

### `GET /api/activities/registrations/{id}`
Busca uma inscrição de atividade específica pelo ID.

### `POST /api/activities/registrations`
Inscreve um ingresso em uma atividade com limite de vagas.
* **Payload (`ActivityRegistrationRequestDTO`)**:
  ```json
  {
    "activityId": 1,
    "ticketId": 15,
    "registeredAt": "2026-06-01T10:00:00"
  }
  ```
* **Resposta Sucesso (201 Created - `ActivityRegistrationResponseDTO`)**.

### `PUT /api/activities/registrations/{id}`
Atualiza os dados de uma inscrição (como datas de check-in/checkout manuais).
* **Payload (`ActivityRegistrationRequestDTO`)**: (mesmos campos do POST)
* **Resposta Sucesso (200 OK - `ActivityRegistrationResponseDTO`)**.

### `DELETE /api/activities/registrations/{id}`
Remove a inscrição de um participante em uma atividade.

---

## 6. Check-In & Auditoria (`/api/checkins`)

### `GET /api/checkins`
Lista o histórico de auditoria de check-ins/outs efetuados.

### `GET /api/checkins/{id}`
Detalha um registro de check-in específico.

### `POST /api/checkins`
Insere manualmente um registro bruto no histórico de acessos.
* **Payload (`CheckInRecordRequestDTO`)**:
  ```json
  {
    "ticketId": 15,
    "scannedByUserId": 3,
    "activityId": null,
    "timestamp": "2026-08-16T09:00:00",
    "type": "CHECK_IN",
    "success": true,
    "failureReason": null
  }
  ```
* **Resposta Sucesso (201 Created - `CheckInRecordResponseDTO`)**.

### `DELETE /api/checkins/{id}`
Remove um registro de histórico de auditoria.

### `POST /api/checkins/scan`
Valida e processa um scan na portaria (Evento) ou nas salas (Atividades).

* **Payload (`CheckInScanRequestDTO`)**:
  ```json
  {
    "ticketId": 15,
    "activityId": 1, 
    "scannedByUserId": 3,
    "type": "CHECK_IN",
    "cpf": "11122233344"
  }
  ```
  *(Nota: O campo `type` é opcional. `cpf`, `ticketId` e `scannedByUserId` são opcionais, mas pelo menos um identificador de participante/ingresso é requerido).*

#### Regras de Negócio e Comportamento:
1. **Identificação do Participante**: O sistema aceita a leitura direta por `ticketId`, por `cpf` (que será limpo e pesquisado no banco) ou por `scannedByUserId` (auto-leitura).
2. **Definição de Tipo (Check-In vs. Check-Out)**:
   - **Com `type` fornecido**: O sistema obedece estritamente ao tipo solicitado (`CHECK_IN` ou `CHECK_OUT`), permitindo forçar entradas ou saídas consecutivas.
   - **Sem `type` fornecido (Nulo)**: O sistema realiza alternância automática (auto-toggle):
     - *Evento (sem `activityId`)*: Se o ingresso possui status `USED`, ele é marcado como `CHECK_OUT` (e status muda para `USED_OUT`). Se o ingresso possui qualquer outro status (`ISSUED`, `USED_OUT`), ele é marcado como `CHECK_IN` (e status muda para `USED`).
     - *Atividade (com `activityId`)*: Consulta o último registro de check-in com sucesso para aquele ingresso na atividade. Se o último tipo foi `CHECK_IN`, alterna para `CHECK_OUT`, caso contrário inicia/alterna com `CHECK_IN`.
3. **Validação de Ingressos**: Ingressos cancelados (`CANCELLED`) ou reembolsados (`REFUNDED`) geram um registro falho e lançam erro `400 Bad Request`.
4. **Auto-inscrição em Atividades (Walk-in)**: Caso o participante faça check-in em uma atividade para a qual não está pré-inscrito, o sistema cria a inscrição automaticamente caso haja vagas disponíveis.

---

## 7. Níveis de Acesso e Regras de Segurança (RBAC)

O sistema implementa regras estritas de segurança com base no papel (`UserRole`) e na origem do cadastro (`selfRegistered`).

| Operação / Recurso | ADMIN | ORGANIZER / SUPPORT / CREDENCIADOR (Staff) | PARTICIPANT (Auto-registrado) |
| :--- | :---: | :---: | :---: |
| **Excluir Entidades (DELETE)** | Sim | Não | Não |
| **Criar/Editar Eventos, Atividades e Categorias** | Sim | Sim | Não |
| **Listar Todos os Usuários / Ingressos** | Sim | Sim | Não |
| **Criar Usuários (`POST /api/users`)** | Sim | Não | Não |
| **Realizar Scan/Check-in (`/api/checkins/**`)** | Sim | Sim | Não |
| **Visualizar Eventos e Atividades (GET)** | Sim | Sim | Sim |
| **Inscrever-se em Eventos** | Sim | Sim | Sim |
| **Inscrever-se em Atividades** | Sim | Sim | Apenas para si (com seu próprio ingresso) |
| **Visualizar/Atualizar Perfil de Usuário** | Qualquer um | Qualquer um | Apenas o próprio perfil (`/me` ou matching ID) |
| **Visualizar/Baixar Ingressos (PDF / QR Code)** | Qualquer um | Qualquer um | Apenas os próprios ingressos |

