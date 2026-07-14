CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL,
    contato VARCHAR(100),
    telefone VARCHAR(20),
    cpf VARCHAR(11) UNIQUE,
    cidade VARCHAR(100),
    idade INTEGER,
    escolaridade VARCHAR(100),
    campus VARCHAR(100),
    emergency_phone VARCHAR(20),
    professional_status VARCHAR(100),
    sigaa BOOLEAN NOT NULL DEFAULT false,
    lgpd_accepted BOOLEAN NOT NULL DEFAULT false,
    self_registered BOOLEAN NOT NULL DEFAULT false,
    opt_in_networking BOOLEAN NOT NULL DEFAULT false,
    opt_in_newsletter BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE events (
    id BIGSERIAL PRIMARY KEY,
    organizer_id BIGINT NOT NULL REFERENCES users(id),
    title VARCHAR(150) NOT NULL,
    description TEXT,
    location VARCHAR(255) NOT NULL,
    start_date_time TIMESTAMP NOT NULL,
    end_date_time TIMESTAMP NOT NULL,
    status VARCHAR(20) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE ticket_categories (
    id BIGSERIAL PRIMARY KEY,
    event_id BIGINT NOT NULL REFERENCES events(id),
    name VARCHAR(50) NOT NULL,
    price NUMERIC(10, 2) NOT NULL,
    max_capacity INTEGER NOT NULL,
    sold_quantity INTEGER NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE tickets (
    id BIGSERIAL PRIMARY KEY,
    ticket_code VARCHAR(36) NOT NULL UNIQUE,
    ticket_category_id BIGINT NOT NULL REFERENCES ticket_categories(id),
    participant_id BIGINT NOT NULL REFERENCES users(id),
    status VARCHAR(20) NOT NULL,
    qr_code_payload TEXT,
    purchased_at TIMESTAMP NOT NULL,
    checked_in_at TIMESTAMP,
    checked_out_at TIMESTAMP,
    wants_shirt BOOLEAN NOT NULL DEFAULT false,
    shirt_size VARCHAR(10),
    shirt_receipt_url VARCHAR(255),
    donation_type VARCHAR(25)
);

CREATE TABLE activities (
    id BIGSERIAL PRIMARY KEY,
    event_id BIGINT NOT NULL REFERENCES events(id),
    title VARCHAR(150) NOT NULL,
    description TEXT,
    speaker VARCHAR(100),
    start_date_time TIMESTAMP NOT NULL,
    end_date_time TIMESTAMP NOT NULL,
    location VARCHAR(255) NOT NULL,
    max_capacity INTEGER,
    type VARCHAR(50),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE activity_registrations (
    id BIGSERIAL PRIMARY KEY,
    activity_id BIGINT NOT NULL REFERENCES activities(id),
    ticket_id BIGINT NOT NULL REFERENCES tickets(id),
    registered_at TIMESTAMP NOT NULL,
    checked_in_at TIMESTAMP,
    checked_out_at TIMESTAMP
);

CREATE TABLE check_in_records (
    id BIGSERIAL PRIMARY KEY,
    ticket_id BIGINT REFERENCES tickets(id),
    scanned_by_user_id BIGINT REFERENCES users(id),
    activity_id BIGINT REFERENCES activities(id),
    timestamp TIMESTAMP NOT NULL,
    type VARCHAR(10) NOT NULL,
    success BOOLEAN NOT NULL,
    failure_reason VARCHAR(100)
);
