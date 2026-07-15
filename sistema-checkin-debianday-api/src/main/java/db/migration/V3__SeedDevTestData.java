package db.migration;

import org.flywaydb.core.api.migration.BaseJavaMigration;
import org.flywaydb.core.api.migration.Context;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.math.BigDecimal;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.Timestamp;
import java.time.LocalDateTime;

public class V3__SeedDevTestData extends BaseJavaMigration {
    static final String CHECK_IN_TYPE = "CHECK_IN";
    static final String CHECK_OUT_TYPE = "CHECK_OUT";

    @Override
    public void migrate(Context context) throws Exception {
        if (!isDevMode(System.getenv("APP_ENV"), activeProfiles(), context.getConnection().getMetaData().getURL())) {
            return;
        }

        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        LocalDateTime nowDateTime = LocalDateTime.now();
        Timestamp now = Timestamp.valueOf(nowDateTime);
        Long adminId = userIdByEmail(context, "admin@debiandayjp.org");

        Long anaId = insertUserIfMissing(context, "Ana Dev", "ana.dev@debiandayjp.org", encoder.encode("password_123"),
                "PARTICIPANT", "83991110001", "10000000001", now);
        Long brunoId = insertUserIfMissing(context, "Bruno Dev", "bruno.dev@debiandayjp.org", encoder.encode("password_123"),
                "PARTICIPANT", "83991110002", "10000000002", now);
        Long carlaId = insertUserIfMissing(context, "Carla Dev", "carla.dev@debiandayjp.org", encoder.encode("password_123"),
                "PARTICIPANT", "83991110003", "10000000003", now);

        Long eventId = insertEventIfMissing(context, adminId, now);
        Long categoryId = insertCategoryIfMissing(context, eventId, now);

        Long anaTicketId = insertTicketIfMissing(context, categoryId, anaId, "11111111-1111-1111-1111-111111111111", "ISSUED", null, null, now);
        Long brunoTicketId = insertTicketIfMissing(context, categoryId, brunoId, "22222222-2222-2222-2222-222222222222", "USED", Timestamp.valueOf(nowDateTime.minusMinutes(20)), null, now);
        Long carlaTicketId = insertTicketIfMissing(context, categoryId, carlaId, "33333333-3333-3333-3333-333333333333", "USED_OUT", Timestamp.valueOf(nowDateTime.minusMinutes(40)), Timestamp.valueOf(nowDateTime.minusMinutes(5)), now);

        Long workshopId = insertActivityIfMissing(context, eventId, "Workshop Dev: Debian na Pratica", "WORKSHOP", nowDateTime.plusHours(1), nowDateTime.plusHours(3), 20, now);
        Long palestraId = insertActivityIfMissing(context, eventId, "Palestra Dev: Comunidade Debian", "PALESTRA", nowDateTime.plusHours(4), nowDateTime.plusHours(5), 80, now);

        insertActivityRegistrationIfMissing(context, workshopId, anaTicketId, now);
        insertActivityRegistrationIfMissing(context, workshopId, brunoTicketId, now);

        insertActivityRegistrationIfMissing(context, palestraId, anaTicketId, now);
        insertActivityRegistrationIfMissing(context, palestraId, brunoTicketId, now);
        insertActivityRegistrationIfMissing(context, palestraId, carlaTicketId, now);

        insertCheckInRecordIfMissing(context, brunoTicketId, adminId, null, CHECK_IN_TYPE, true, null, Timestamp.valueOf(nowDateTime.minusMinutes(20)));
        insertCheckInRecordIfMissing(context, carlaTicketId, adminId, null, CHECK_IN_TYPE, true, null, Timestamp.valueOf(nowDateTime.minusMinutes(40)));
        insertCheckInRecordIfMissing(context, carlaTicketId, adminId, null, CHECK_OUT_TYPE, true, null, Timestamp.valueOf(nowDateTime.minusMinutes(5)));
    }

    static boolean isDevMode(String appEnv, String activeProfiles) {
        return isDevMode(appEnv, activeProfiles, null);
    }

    static boolean isDevMode(String appEnv, String activeProfiles, String jdbcUrl) {
        if ("dev".equalsIgnoreCase(appEnv)) {
            return true;
        }
        if (jdbcUrl != null && (jdbcUrl.contains("localhost") || jdbcUrl.contains("127.0.0.1"))) {
            return true;
        }
        if (activeProfiles == null || activeProfiles.isBlank()) {
            return false;
        }
        for (String profile : activeProfiles.split(",")) {
            if ("dev".equalsIgnoreCase(profile.trim())) {
                return true;
            }
        }
        return false;
    }

    private static String activeProfiles() {
        String systemProperty = System.getProperty("spring.profiles.active");
        if (systemProperty != null && !systemProperty.isBlank()) {
            return systemProperty;
        }
        return System.getenv("SPRING_PROFILES_ACTIVE");
    }

    private Long userIdByEmail(Context context, String email) throws Exception {
        Long id = queryId(context, "SELECT id FROM users WHERE email = ?", email);
        if (id == null) {
            throw new IllegalStateException("Admin seed user not found: " + email);
        }
        return id;
    }

    private Long insertUserIfMissing(Context context, String name, String email, String passwordHash, String role,
                                     String phone, String cpf, Timestamp now) throws Exception {
        Long existingId = queryId(context, "SELECT id FROM users WHERE email = ?", email);
        if (existingId != null) {
            return existingId;
        }

        return insertReturningId(context, """
                INSERT INTO users (
                    name, email, password_hash, role, contato, telefone, cpf, cidade, idade,
                    escolaridade, campus, emergency_phone, professional_status, sigaa,
                    lgpd_accepted, self_registered, opt_in_networking, opt_in_newsletter, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                RETURNING id
                """,
                name, email, passwordHash, role, phone, phone, cpf, "Joao Pessoa - PB", 25,
                "SUPERIOR_COMPLETO", "College Dev", phone, "Estudante universitario",
                false, true, true, true, true, now);
    }

    private Long insertEventIfMissing(Context context, Long organizerId, Timestamp now) throws Exception {
        Long existingId = queryId(context, "SELECT id FROM events WHERE title = ?", "Debian Day JP Dev");
        if (existingId != null) {
            return existingId;
        }

        return insertReturningId(context, """
                INSERT INTO events (
                    organizer_id, title, description, location, start_date_time, end_date_time, status, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                RETURNING id
                """,
                organizerId,
                "Debian Day JP Dev",
                "Evento de desenvolvimento para testar credenciamento, ingressos e atividades.",
                "Ambiente Local",
                Timestamp.valueOf(LocalDateTime.now().minusMinutes(15)),
                Timestamp.valueOf(LocalDateTime.now().plusHours(8)),
                "PUBLISHED",
                now);
    }

    private Long insertCategoryIfMissing(Context context, Long eventId, Timestamp now) throws Exception {
        Long existingId = queryId(context, "SELECT id FROM ticket_categories WHERE event_id = ? AND name = ?", eventId, "Entrada Dev");
        if (existingId != null) {
            return existingId;
        }

        return insertReturningId(context, """
                INSERT INTO ticket_categories (event_id, name, price, max_capacity, sold_quantity, created_at)
                VALUES (?, ?, ?, ?, ?, ?)
                RETURNING id
                """,
                eventId, "Entrada Dev", BigDecimal.ZERO, 100, 3, now);
    }

    private Long insertTicketIfMissing(Context context, Long categoryId, Long participantId, String code, String status,
                                       Timestamp checkedInAt, Timestamp checkedOutAt, Timestamp now) throws Exception {
        Long existingId = queryId(context, "SELECT id FROM tickets WHERE ticket_code = ?", code);
        if (existingId != null) {
            return existingId;
        }

        return insertReturningId(context, """
                INSERT INTO tickets (
                    ticket_code, ticket_category_id, participant_id, status, qr_code_payload, purchased_at,
                    checked_in_at, checked_out_at, wants_shirt, shirt_size, donation_type
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                RETURNING id
                """,
                code, categoryId, participantId, status,
                "http://localhost:3000/admin/confirmar/presenca/entrada/" + participantId,
                now, checkedInAt, checkedOutAt, false, null, "FOOD_OR_PIX");
    }

    private Long insertActivityIfMissing(Context context, Long eventId, String title, String type,
                                         LocalDateTime startsAt, LocalDateTime endsAt, int maxCapacity, Timestamp now) throws Exception {
        Long existingId = queryId(context, "SELECT id FROM activities WHERE event_id = ? AND title = ?", eventId, title);
        if (existingId != null) {
            return existingId;
        }

        return insertReturningId(context, """
                INSERT INTO activities (
                    event_id, title, description, speaker, start_date_time, end_date_time,
                    location, max_capacity, type, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                RETURNING id
                """,
                eventId, title, "Atividade criada pelo seed de desenvolvimento.", "Equipe Debian Day",
                Timestamp.valueOf(startsAt), Timestamp.valueOf(endsAt), "Sala Dev",
                maxCapacity, type, now);
    }

    private void insertActivityRegistrationIfMissing(Context context, Long activityId, Long ticketId, Timestamp now) throws Exception {
        Long existingId = queryId(context, "SELECT id FROM activity_registrations WHERE activity_id = ? AND ticket_id = ?", activityId, ticketId);
        if (existingId != null) {
            return;
        }

        insertReturningId(context, """
                INSERT INTO activity_registrations (activity_id, ticket_id, registered_at)
                VALUES (?, ?, ?)
                RETURNING id
                """,
                activityId, ticketId, now);
    }

    private void insertCheckInRecordIfMissing(Context context, Long ticketId, Long scannedByUserId, Long activityId,
                                              String type, boolean success, String failureReason, Timestamp timestamp) throws Exception {
        Long existingId = queryId(context, """
                SELECT id FROM check_in_records
                WHERE ticket_id = ? AND scanned_by_user_id = ? AND type = ? AND activity_id IS NOT DISTINCT FROM ?
                """, ticketId, scannedByUserId, type, activityId);
        if (existingId != null) {
            return;
        }

        insertReturningId(context, """
                INSERT INTO check_in_records (
                    ticket_id, scanned_by_user_id, activity_id, timestamp, type, success, failure_reason
                ) VALUES (?, ?, ?, ?, ?, ?, ?)
                RETURNING id
                """,
                ticketId, scannedByUserId, activityId, timestamp, type, success, failureReason);
    }

    private Long queryId(Context context, String sql, Object... values) throws Exception {
        try (PreparedStatement statement = context.getConnection().prepareStatement(sql)) {
            bind(statement, values);
            try (ResultSet result = statement.executeQuery()) {
                return result.next() ? result.getLong("id") : null;
            }
        }
    }

    private Long insertReturningId(Context context, String sql, Object... values) throws Exception {
        try (PreparedStatement statement = context.getConnection().prepareStatement(sql)) {
            bind(statement, values);
            try (ResultSet result = statement.executeQuery()) {
                result.next();
                return result.getLong("id");
            }
        }
    }

    private void bind(PreparedStatement statement, Object... values) throws Exception {
        for (int i = 0; i < values.length; i++) {
            statement.setObject(i + 1, values[i]);
        }
    }
}
