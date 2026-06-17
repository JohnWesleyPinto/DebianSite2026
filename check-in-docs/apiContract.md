# Contrato Completo de API REST (v1) - Sistema de Check-In/Out

Este documento detalha a especificação das rotas (endpoints) atualizadas do sistema de Check-In/Out baseadas na implementação atual da API em Spring Boot.

---

## 1. Usuários (Gestão de Acesso)

### `GET /api/users`
Lista todos os usuários.
* **Resposta Sucesso (200 OK)**: Retorna lista de `UserResponseDTO`.

### `GET /api/users/{id}`
Detalha um usuário específico.
* **Resposta Sucesso (200 OK)**: Retorna um `UserResponseDTO`.
* **Resposta Erro (404 Not Found)**: Usuário não encontrado.

### `POST /api/users`
Cria um novo usuário no sistema.
* **Payload (`UserRequestDTO`)**:
  ```json
  {
    "name": "Maria Silva",
    "email": "maria@example.com",
    "passwordHash": "senha_criptografada",
    "role": "ADMIN"
  }
  ```
* **Resposta Sucesso (201 Created)**: Usuário criado.

### `DELETE /api/users/{id}`
Remove um usuário do sistema.
* **Resposta Sucesso (204 No Content)**: Deletado com sucesso.

---

## 2. Eventos

### `GET /api/events`
Lista todos os eventos cadastrados.
* **Resposta Sucesso (200 OK)**: Retorna lista de `EventResponseDTO`.

### `GET /api/events/{id}`
Busca informações completas de um evento.
* **Resposta Sucesso (200 OK)**: Retorna `EventResponseDTO`.

### `POST /api/events`
Cria um novo evento.
* **Payload (`EventRequestDTO`)**:
  ```json
  {
    "organizerId": 1,
    "title": "DebianDay 2026",
    "description": "Encontro anual",
    "location": "UFPB",
    "startDateTime": "2026-08-16T08:00:00",
    "endDateTime": "2026-08-16T18:00:00",
    "status": "PUBLISHED"
  }
  ```
* **Resposta Sucesso (201 Created)**: Evento criado.

### `DELETE /api/events/{id}`
Exclui um evento.
* **Resposta Sucesso (204 No Content)**: Removido.

---

## 3. Ingressos e Categorias

### `GET /api/tickets/categories`
Lista todas as categorias de ingressos disponíveis.

### `POST /api/tickets/categories`
Cria uma categoria de ingressos para um evento.
* **Payload (`TicketCategoryRequestDTO`)**:
  ```json
  {
    "eventId": 1,
    "name": "Lote Único",
    "price": 50.00,
    "maxCapacity": 100,
    "soldQuantity": 0
  }
  ```

### `GET /api/tickets`
Lista todos os ingressos gerados no sistema.

### `GET /api/tickets/{id}`
Busca um ingresso pelo seu ID numérico.

### `POST /api/tickets`
Gera/Emite um ingresso para um participante.
* **Payload (`TicketRequestDTO`)**:
  ```json
  {
    "ticketCategoryId": 1,
    "participantId": 2,
    "status": "VALID",
    "qrCodePayload": "xyz",
    "purchasedAt": "2026-06-01T10:00:00"
  }
  ```

### `DELETE /api/tickets/{id}`
Cancela/exclui um ingresso.

### `GET /api/tickets/{id}/pdf`
* **Resposta Sucesso (200 OK)**: Download de arquivo `application/pdf`.

### `GET /api/tickets/{id}/qrcode`
* **Resposta Sucesso (200 OK)**: Download de imagem `image/png`.

---

## 4. Atividades da Agenda

### `GET /api/activities`
Lista todas as atividades (palestras, minicursos).

### `GET /api/activities/{id}`
Detalha uma atividade específica.

### `POST /api/activities`
Cadastra uma nova atividade no cronograma.
* **Payload (`ActivityRequestDTO`)**:
  ```json
  {
    "eventId": 1,
    "title": "Palestra Magna",
    "description": "Abertura oficial",
    "speaker": "Fulano",
    "startDateTime": "2026-08-16T09:00:00",
    "endDateTime": "2026-08-16T10:00:00",
    "location": "Auditório",
    "maxCapacity": 200
  }
  ```

### `DELETE /api/activities/{id}`
Remove a atividade.

### `GET /api/activities/{id}/qrcode`
* **Resposta Sucesso (200 OK)**: Imagem PNG com o QR Code oficial da sala de atividade (para auto check-in).

### `GET /api/activities/registrations`
Lista todos os participantes inscritos nas atividades com lotação restrita.

### `POST /api/activities/registrations`
Inscreve o participante numa atividade.
* **Payload (`ActivityRegistrationRequestDTO`)**:
  ```json
  {
    "activityId": 1,
    "ticketId": 15,
    "registeredAt": "2026-06-01T10:00:00"
  }
  ```

---

## 5. Check-In & Auditoria

### `GET /api/checkins`
Lista histórico de entradas e saídas.

### `GET /api/checkins/{id}`
Detalha um registro de check-in.

### `POST /api/checkins`
Adiciona um registro cru de acesso no histórico.
* **Payload (`CheckInRecordRequestDTO`)**:
  ```json
  {
    "ticketId": 15,
    "scannedByUserId": 3,
    "activityId": 1,
    "timestamp": "2026-08-16T09:50:00",
    "type": "CHECK_IN",
    "success": true,
    "failureReason": null
  }
  ```

### `POST /api/checkins/scan`
Processa a lógica transacional do scan de um QR Code na portaria ou na atividade.
* **Payload (`CheckInScanRequestDTO`)**:
  ```json
  {
    "ticketId": 15,
    "activityId": 1,
    "scannedByUserId": 3,
    "type": "CHECK_IN"
  }
  ```
* **Resposta Sucesso (201 Created)**: Check-in realizado e liberado. Retorna o registro.
* **Resposta Erro (400 Bad Request)**: Check-in bloqueado (lotação excedida, já realizou check-in, etc).

### `DELETE /api/checkins/{id}`
Remove um registro de check-in da auditoria.
