# 📍 Mapa de Funcionalidades e Localização de Código — DebianDay 2026

Este documento descreve onde cada funcionalidade do projeto **DebianDay 2026** está implementada no código-fonte, dividida entre a API Backend (Spring Boot), o Painel Administrativo & Check-in (React/Vite) e o Site Institucional Público (React/Vite).

---

## 🏗️ Estrutura Geral do Projeto

| Módulo | Tecnologia | Caminho Relativo | Descrição |
| :--- | :--- | :--- | :--- |
| **Backend API** | Java 21 / Spring Boot 3 / Flyway | `sistema-checkin-debianday-api` | REST API, autenticação JWT, regra de negócio de check-in, ingressos e métricas. |
| **Admin & Check-in** | React / Vite / TanStack Router | `sistema-checkin-debianday-front-end` | Painel administrativo para gestão de eventos, conferência de QR Code e credenciamento. |
| **Site Público** | React / Vite / Wouter | `debianday-site-front-End` | Portal do participante com programação, palestrantes, patrocinadores e IA assistant. |

---

## 🔑 1. Autenticação, Usuários e Segurança

### 🛡️ Backend Java API
* **Login, Registro e Refresh Token JWT**:
  * Controller: `sistema-checkin-debianday-api/src/main/java/sistema_checkin_debianday/sistema_checkin_debianday/user/AuthController.java`
  * Serviço: `sistema-checkin-debianday-api/src/main/java/sistema_checkin_debianday/sistema_checkin_debianday/user/AuthService.java`
  * Utilitário JWT: `sistema-checkin-debianday-api/src/main/java/sistema_checkin_debianday/sistema_checkin_debianday/core/utils/JwtUtil.java`
  * Filtro de Segurança: `sistema-checkin-debianday-api/src/main/java/sistema_checkin_debianday/sistema_checkin_debianday/config/JwtFilter.java`
  * Configuração Spring Security: `sistema-checkin-debianday-api/src/main/java/sistema_checkin_debianday/sistema_checkin_debianday/config/SecurityConfig.java`
* **Recuperação e Alteração de Senha**:
  * Controller: `sistema-checkin-debianday-api/src/main/java/sistema_checkin_debianday/sistema_checkin_debianday/user/UserController.java`
  * Serviço de Token de Reset: `sistema-checkin-debianday-api/src/main/java/sistema_checkin_debianday/sistema_checkin_debianday/user/PasswordResetService.java`
  * Limpeza Automática de Tokens Expirados: `sistema-checkin-debianday-api/src/main/java/sistema_checkin_debianday/sistema_checkin_debianday/user/PasswordResetCleanupTask.java`
* **Gestão de Perfil de Usuários (Admin / Participantes)**:
  * Controller: `sistema-checkin-debianday-api/src/main/java/sistema_checkin_debianday/sistema_checkin_debianday/user/UserController.java`
  * Entidade JPA: `sistema-checkin-debianday-api/src/main/java/sistema_checkin_debianday/sistema_checkin_debianday/user/User.java`
  * Validador CPF: `sistema-checkin-debianday-api/src/main/java/sistema_checkin_debianday/sistema_checkin_debianday/user/validator/CpfValidator.java`

### 💻 Frontend Admin & Check-in
* Tela de Login: `sistema-checkin-debianday-front-end/src/routes/login.tsx`
* Tela de Cadastro: `sistema-checkin-debianday-front-end/src/routes/register.tsx`
* Esqueci Minha Senha / Reset: `sistema-checkin-debianday-front-end/src/routes/forgot-password.tsx` & `sistema-checkin-debianday-front-end/src/routes/reset-password.tsx`
* Perfil do Usuário Logado: `sistema-checkin-debianday-front-end/src/routes/_authenticated/profile.tsx`
* Gestão de Usuários (Admin): `sistema-checkin-debianday-front-end/src/routes/_admin/admin/users.tsx`
* Serviços de API: `sistema-checkin-debianday-front-end/src/services/auth.service.ts` & `sistema-checkin-debianday-front-end/src/services/user.service.ts`

---

## 🎟️ 2. Eventos, Ingressos e Atividades

### 🛡️ Backend Java API
* **Gerenciamento de Eventos**:
  * Controller: `sistema-checkin-debianday-api/src/main/java/sistema_checkin_debianday/sistema_checkin_debianday/event/EventController.java`
  * Serviço: `sistema-checkin-debianday-api/src/main/java/sistema_checkin_debianday/sistema_checkin_debianday/event/EventService.java`
  * Entidade: `sistema-checkin-debianday-api/src/main/java/sistema_checkin_debianday/sistema_checkin_debianday/event/Event.java`
* **Emissão e Categoria de Ingressos (Tickets)**:
  * Controller: `sistema-checkin-debianday-api/src/main/java/sistema_checkin_debianday/sistema_checkin_debianday/ticket/TicketController.java`
  * Serviço: `sistema-checkin-debianday-api/src/main/java/sistema_checkin_debianday/sistema_checkin_debianday/ticket/TicketService.java`
  * Categorias (VIP, Geral, Organização, Palestrante): `sistema-checkin-debianday-api/src/main/java/sistema_checkin_debianday/sistema_checkin_debianday/ticket/TicketCategory.java`
* **Atividades (Palestras, Workshops, Grupos)**:
  * Controller: `sistema-checkin-debianday-api/src/main/java/sistema_checkin_debianday/sistema_checkin_debianday/activity/ActivityController.java`
  * Serviço: `sistema-checkin-debianday-api/src/main/java/sistema_checkin_debianday/sistema_checkin_debianday/activity/ActivityService.java`

### 💻 Frontend Admin & Check-in
* Lista/Cadastro de Eventos: `sistema-checkin-debianday-front-end/src/routes/_admin/admin/events.tsx` (Admin) & `sistema-checkin-debianday-front-end/src/routes/_authenticated/events.tsx` (Participante)
* Meus Ingressos e Compra: `sistema-checkin-debianday-front-end/src/routes/_authenticated/tickets.tsx`
* Gestão de Ingressos (Admin): `sistema-checkin-debianday-front-end/src/routes/_admin/admin/tickets.tsx`
* Inscrição em Atividades & Grade: `sistema-checkin-debianday-front-end/src/routes/_authenticated/activities.tsx` & `sistema-checkin-debianday-front-end/src/routes/_authenticated/activities.$activityId.tsx`
* CRUD de Atividades (Admin): `sistema-checkin-debianday-front-end/src/routes/_admin/admin/activities.tsx`

### 🌐 Frontend Site Público
* Grade Completa da Programação: `debianday-site-front-End/client/src/pages/Agenda.tsx` & `debianday-site-front-End/client/src/components/ScheduleSection.tsx`
* Detalhes do Evento: `debianday-site-front-End/client/src/components/EventDetails.tsx`
* Contador Regressivo: `debianday-site-front-End/client/src/components/CountdownSection.tsx`

---

## 📲 3. Credenciamento e Check-in (Entrada no Evento)

### 🛡️ Backend Java API
* **Registro e Validação de Check-in**:
  * Controller: `sistema-checkin-debianday-api/src/main/java/sistema_checkin_debianday/sistema_checkin_debianday/checkin/CheckInRecordController.java`
  * Serviço: `sistema-checkin-debianday-api/src/main/java/sistema_checkin_debianday/sistema_checkin_debianday/checkin/CheckInRecordService.java`
  * Entidade JPA: `sistema-checkin-debianday-api/src/main/java/sistema_checkin_debianday/sistema_checkin_debianday/checkin/CheckInRecord.java`

### 💻 Frontend Admin & Check-in
* **Estação de Leitura de QR Code**: `sistema-checkin-debianday-front-end/src/routes/_admin/checkin.tsx`
* **Confirmação Manual por Ticket ID**: `sistema-checkin-debianday-front-end/src/routes/_admin/confirmar.presenca.entrada.$ticketId.tsx`
* **Histórico e Relatório de Check-ins**: `sistema-checkin-debianday-front-end/src/routes/_admin/admin/checkins.tsx`
* Hook de Requisições: `sistema-checkin-debianday-front-end/src/hooks/useCheckIns.ts`

---

## 📊 4. Métricas e Dashboard Administrativo

### 🛡️ Backend Java API
* Controller: `sistema-checkin-debianday-api/src/main/java/sistema_checkin_debianday/sistema_checkin_debianday/metrics/MetricsController.java`
* Serviço: `sistema-checkin-debianday-api/src/main/java/sistema_checkin_debianday/sistema_checkin_debianday/metrics/MetricsService.java`

### 💻 Frontend Admin
* Dashboard Visual com Indicadores: `sistema-checkin-debianday-front-end/src/routes/_admin/admin/metrics.tsx`

---

## 🌐 5. Site Institucional Público & Experiência do Usuário

### 🌐 Frontend Site Público (`debianday-site-front-End`)
* **Página Inicial (Home)**: `debianday-site-front-End/client/src/pages/Home.tsx` & Carrossel Destaque `debianday-site-front-End/client/src/components/HeroCarousel.tsx`
* **Sobre o Evento e Debian**: `debianday-site-front-End/client/src/components/AboutSection.tsx`
* **Patrocinadores**: `debianday-site-front-End/client/src/pages/Sponsors.tsx` & `debianday-site-front-End/client/src/components/SponsorsSection.tsx`
* **Organização e Comunidade Debian-PB**: `debianday-site-front-End/client/src/pages/Organizacao.tsx`
* **Localização e Mapa Interativo**: `debianday-site-front-End/client/src/components/Map.tsx`
* **Termos de Privacidade e LGPD**: `debianday-site-front-End/client/src/pages/Privacidade.tsx` & Consentimento de Cookies `debianday-site-front-End/client/src/components/CookieConsent.tsx`
* **Assistente de Inteligência Artificial (Chatbot)**: `debianday-site-front-End/client/src/components/AIChatBox.tsx`

---

## 🗄️ 6. Banco de Dados, Migrações e Seeds (Flyway)

* **Localização no Projeto**: `sistema-checkin-debianday-api/src/main/resources/db/migration`
* **Schema SQL Inicial**: `sistema-checkin-debianday-api/src/main/resources/db/migration/V1__Initial_Schema.sql`
* **Seed de Usuários Padrão (Java)**: `sistema-checkin-debianday-api/src/main/java/db/migration/V2__SeedInitialUsers.java`
* **Seed de Dados para Ambiente de Teste/Dev**: `sistema-checkin-debianday-api/src/main/java/db/migration/V3__SeedDevTestData.java`
