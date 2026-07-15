CREATE VIEW metrics_tickets AS
SELECT
    id,
    purchased_at
FROM tickets
WHERE deleted_at IS NULL;

CREATE VIEW metrics_event_vacancies AS
SELECT
    e.id AS event_id,
    e.title AS event_title,
    tc.id AS category_id,
    tc.name AS category_name,
    GREATEST(0, tc.max_capacity - tc.sold_quantity) AS remaining_vacancies
FROM ticket_categories tc
JOIN events e ON e.id = tc.event_id
WHERE tc.deleted_at IS NULL
  AND e.deleted_at IS NULL;

CREATE VIEW metrics_activity_vacancies AS
SELECT
    a.id AS activity_id,
    a.title AS activity_title,
    e.title AS event_title,
    COALESCE(a.max_capacity, 0) AS capacity,
    COUNT(ar.id)::INTEGER AS registered,
    CASE
        WHEN a.max_capacity IS NULL THEN NULL
        ELSE GREATEST(0, a.max_capacity - COUNT(ar.id)::INTEGER)
    END AS remaining_vacancies
FROM activities a
JOIN events e ON e.id = a.event_id
LEFT JOIN activity_registrations ar
    ON ar.activity_id = a.id
   AND ar.deleted_at IS NULL
WHERE a.deleted_at IS NULL
  AND e.deleted_at IS NULL
GROUP BY a.id, a.title, e.title, a.max_capacity;

CREATE VIEW metrics_shirt_interests AS
SELECT
    u.name,
    u.cpf,
    t.ticket_code AS ticket,
    u.sigaa,
    t.status,
    t.shirt_size AS shirt,
    t.donation_type AS donation,
    tc.name AS ticket_category
FROM tickets t
JOIN users u ON u.id = t.participant_id
JOIN ticket_categories tc ON tc.id = t.ticket_category_id
WHERE t.deleted_at IS NULL
  AND t.wants_shirt = true;
