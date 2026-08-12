DROP VIEW IF EXISTS metrics_shirt_interests;

ALTER TABLE tickets ALTER COLUMN shirt_size TYPE VARCHAR(30);
ALTER TABLE tickets ADD COLUMN shirt_color VARCHAR(100);

CREATE VIEW metrics_shirt_interests AS
SELECT
    u.name,
    u.cpf,
    u.email,
    u.telefone,
    u.contato,
    u.emergency_phone,
    u.cidade,
    u.college,
    u.company,
    u.professional_status,
    t.ticket_code AS ticket,
    u.sigaa,
    t.status,
    t.shirt_size AS shirt,
    t.donation_type AS donation,
    tc.name AS ticket_category,
    tc.event_id
FROM tickets t
JOIN users u ON u.id = t.participant_id
JOIN ticket_categories tc ON tc.id = t.ticket_category_id
WHERE t.deleted_at IS NULL
  AND t.wants_shirt = true;
