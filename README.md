# 🐧 Debian Day Paraíba 2026

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)
[![Community: Debian](https://img.shields.io/badge/Community-Debian_Para%C3%ADba-red.svg)](https://salsa.debian.org/debian-paraiba-team)

[ 🇧🇷 **Português** ](#-português) | [ 🇺🇸 **English** ](#-english)

---

## 🇧🇷 Português

### 🎯 Objetivo do Projeto
 O **Debian Day Paraíba 2026** é o ecossistema de software de código aberto desenvolvido para gerenciar o evento oficial da comunidade Debian na Paraíba. O projeto centraliza todo o fluxo do evento: desde o site institucional com programação e inscrições até o painel administrativo de credenciamento e validação de ingressos por QR Code em tempo real.

---

### 🚀 Funcionalidades Principais

* **Inscrição de Participantes & Ingressos:** Cadastro simplificado com validação de CPF e geração de ingressos em PDF com QR Code seguro.
* **Campanha de Doação Solidária:** Modal de seleção para doação de alimentos (2kg presenciais) ou contribuição via PIX em apoio a ONGs parceiras (@jpgeladeirasolidaria).
* **Grade de Programação & Atividades:** Visualização de palestras, workshops e minicursos com reserva de vagas.
* **Prevenção de Conflitos de Horários:** Bloqueio automático de inscrições simultâneas em workshops com horários conflitantes.
* **Credenciamento via QR Code:** Leitura de QR Code pela câmera (webcam/smartphone) no painel do credenciador para controle de entrada rápido e seguro.
* **Métricas em Tempo Real:** Dashboard administrativo com indicadores de inscritos, presença confirmada e capacidade das salas.

---

### 🏗️ Estrutura do Ecossistema

O projeto é composto por 3 módulos principais:

| Módulo | Tecnologia | Descrição |
| :--- | :--- | :--- |
| [`debianday-site-front-End`](./debianday-site-front-End/) | React 19, Vite, Wouter, Express, tRPC | Site público do evento (Landing Page, Programação e Inscrição). |
| [`sistema-checkin-debianday-front-end`](./sistema-checkin-debianday-front-end/) | React, Vite, TanStack Router/Query, Tailwind | Painel do credenciador e área logada do participante. |
| [`sistema-checkin-debianday-api`](./sistema-checkin-debianday-api/) | Java 21, Spring Boot 3, JWT, PostgreSQL, Flyway | API REST central de regras de negócio, autenticação e credenciamento. |

---

### 💻 Como Executar Localmente

#### 1. Backend (Spring Boot API)
```bash
cd sistema-checkin-debianday-api
docker-compose up -d    # Sobe PostgreSQL (porta 5433) e Redis (porta 6379)
./mvnw spring-boot:run   # API em http://localhost:8080
```

#### 2. Site Público
```bash
cd debianday-site-front-End
cp .env.example .env    # Configure seu DATABASE_URL local
npm install
npm run db:push         # Aplica o schema no PostgreSQL local
npm run dev             # Site em http://localhost:5000
```

#### 3. Painel Admin / Check-in
```bash
cd sistema-checkin-debianday-front-end
npm install
npm run dev             # Painel em http://localhost:3000
```

---

## 🇺🇸 English

### 🎯 Project Objective
The **Debian Day Paraíba 2026** is an open-source software ecosystem designed to manage the official Debian community event in Paraíba, Brazil. The project unifies the entire event lifecycle: from the public landing page with schedule and registration to the administrative dashboard for check-in and real-time QR Code ticket validation.

---

### 🚀 Key Features

* **Participant Registration & Tickets:** Streamlined registration form with CPF validation and downloadable PDF tickets containing secure QR Codes.
* **Social Solidarity Campaign:** Integrated donation selection modal for food donation (2kg on-site) or PIX support contributions backing partner NGOs (@jpgeladeirasolidaria).
* **Event Schedule & Activities:** Interactive timeline for lectures, workshops, and courses with seat reservation.
* **Schedule Conflict Prevention:** Automated prevention of overlapping workshop registrations for both attendees and admins.
* **QR Code Check-in:** Camera-based QR Code scanning (webcam/smartphone) for fast and secure event check-in.
* **Real-time Metrics:** Admin dashboard featuring attendance stats, confirmed check-ins, and room capacity tracking.

---

### 🏗️ Ecosystem Structure

The project consists of 3 main modules:

| Module | Technology | Description |
| :--- | :--- | :--- |
| [`debianday-site-front-End`](./debianday-site-front-End/) | React 19, Vite, Wouter, Express, tRPC | Public event site (Landing page, Schedule, and Registration). |
| [`sistema-checkin-debianday-front-end`](./sistema-checkin-debianday-front-end/) | React, Vite, TanStack Router/Query, Tailwind | Admin check-in scanner and attendee portal. |
| [`sistema-checkin-debianday-api`](./sistema-checkin-debianday-api/) | Java 21, Spring Boot 3, JWT, PostgreSQL, Flyway | Core REST API for business logic, auth, and check-ins. |

---

### 💻 Quick Start (Local Setup)

#### 1. Backend (Spring Boot API)
```bash
cd sistema-checkin-debianday-api
docker-compose up -d    # Starts PostgreSQL (port 5433) & Redis (port 6379)
./mvnw spring-boot:run   # API runs at http://localhost:8080
```

#### 2. Public Site
```bash
cd debianday-site-front-End
cp .env.example .env    # Configure your local DATABASE_URL
npm install
npm run db:push         # Applies schema to local PostgreSQL
npm run dev             # Site runs at http://localhost:5000
```

#### 3. Admin / Check-in Portal
```bash
cd sistema-checkin-debianday-front-end
npm install
npm run dev             # Admin panel runs at http://localhost:3000
```

---

## 👥 Authors & Contributors
* **John Wesley**
* **Lucas Ramalho**
* **Comunidade Debian Paraíba**

---

## 🔓 License
This project is open-source under the **[MIT License](./LICENSE)**.
