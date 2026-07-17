package sistema_checkin_debianday.sistema_checkin_debianday.metrics;

import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import sistema_checkin_debianday.sistema_checkin_debianday.metrics.dto.MetricsResponse.ActivityVacancy;
import sistema_checkin_debianday.sistema_checkin_debianday.metrics.dto.MetricsResponse.EventVacancy;
import sistema_checkin_debianday.sistema_checkin_debianday.metrics.dto.MetricsResponse.ShirtInterest;

import java.time.LocalDateTime;
import java.util.List;

@Repository
@RequiredArgsConstructor
public class MetricsRepository {

    private final JdbcTemplate jdbcTemplate;

    public long countTickets(Long eventId) {
        if (eventId == null) {
            return count("SELECT COUNT(*) FROM metrics_tickets");
        }
        Long value = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM metrics_tickets WHERE event_id = ?",
                Long.class,
                eventId);
        return value != null ? value : 0;
    }

    public long countTicketsFrom(Long eventId, LocalDateTime from) {
        if (eventId == null) {
            Long value = jdbcTemplate.queryForObject(
                    "SELECT COUNT(*) FROM metrics_tickets WHERE purchased_at >= ?",
                    Long.class,
                    from);
            return value != null ? value : 0;
        }
        Long value = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM metrics_tickets WHERE event_id = ? AND purchased_at >= ?",
                Long.class,
                eventId,
                from);
        return value != null ? value : 0;
    }

    public long countTicketsUntil(Long eventId, LocalDateTime to) {
        if (eventId == null) {
            Long value = jdbcTemplate.queryForObject(
                    "SELECT COUNT(*) FROM metrics_tickets WHERE purchased_at < ?",
                    Long.class,
                    to);
            return value != null ? value : 0;
        }
        Long value = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM metrics_tickets WHERE event_id = ? AND purchased_at < ?",
                Long.class,
                eventId,
                to);
        return value != null ? value : 0;
    }

    public long countTicketsBetween(Long eventId, LocalDateTime from, LocalDateTime to) {
        if (eventId == null) {
            Long value = jdbcTemplate.queryForObject(
                    "SELECT COUNT(*) FROM metrics_tickets WHERE purchased_at >= ? AND purchased_at < ?",
                    Long.class,
                    from,
                    to);
            return value != null ? value : 0;
        }
        Long value = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM metrics_tickets WHERE event_id = ? AND purchased_at >= ? AND purchased_at < ?",
                Long.class,
                eventId,
                from,
                to);
        return value != null ? value : 0;
    }

    public List<EventVacancy> eventVacancies(Long eventId) {
        if (eventId != null) {
            return jdbcTemplate.query(
                    "SELECT event_id, event_title, category_id, category_name, remaining_vacancies FROM metrics_event_vacancies WHERE event_id = ?",
                    (rs, rowNum) -> new EventVacancy(
                            rs.getLong("event_id"),
                            rs.getString("event_title"),
                            rs.getLong("category_id"),
                            rs.getString("category_name"),
                            rs.getInt("remaining_vacancies")),
                    eventId);
        }
        return jdbcTemplate.query(
                "SELECT event_id, event_title, category_id, category_name, remaining_vacancies FROM metrics_event_vacancies",
                (rs, rowNum) -> new EventVacancy(
                        rs.getLong("event_id"),
                        rs.getString("event_title"),
                        rs.getLong("category_id"),
                        rs.getString("category_name"),
                        rs.getInt("remaining_vacancies")));
    }

    public List<ActivityVacancy> activityVacancies(Long eventId) {
        if (eventId != null) {
            return jdbcTemplate.query(
                    "SELECT activity_id, activity_title, event_title, capacity, registered, remaining_vacancies FROM metrics_activity_vacancies WHERE event_id = ?",
                    (rs, rowNum) -> new ActivityVacancy(
                            rs.getLong("activity_id"),
                            rs.getString("activity_title"),
                            rs.getString("event_title"),
                            rs.getInt("capacity"),
                            rs.getInt("registered"),
                            rs.getObject("remaining_vacancies", Integer.class)),
                    eventId);
        }
        return jdbcTemplate.query(
                "SELECT activity_id, activity_title, event_title, capacity, registered, remaining_vacancies FROM metrics_activity_vacancies",
                (rs, rowNum) -> new ActivityVacancy(
                        rs.getLong("activity_id"),
                        rs.getString("activity_title"),
                        rs.getString("event_title"),
                        rs.getInt("capacity"),
                        rs.getInt("registered"),
                        rs.getObject("remaining_vacancies", Integer.class)));
    }

    public List<ShirtInterest> shirtInterests(Long eventId) {
        String columns = """
                name, cpf, email, telefone, contato, emergency_phone, cidade, college, company, professional_status,
                ticket, sigaa, status, shirt, donation, ticket_category
                """;
        if (eventId != null) {
            return jdbcTemplate.query(
                    "SELECT " + columns + " FROM metrics_shirt_interests WHERE event_id = ?",
                    (rs, rowNum) -> new ShirtInterest(
                            rs.getString("name"),
                            rs.getString("cpf"),
                            rs.getString("email"),
                            rs.getString("telefone"),
                            rs.getString("contato"),
                            rs.getString("emergency_phone"),
                            rs.getString("cidade"),
                            rs.getString("college"),
                            rs.getString("company"),
                            rs.getString("professional_status"),
                            rs.getString("ticket"),
                            rs.getBoolean("sigaa"),
                            rs.getString("status"),
                            rs.getString("shirt"),
                            rs.getString("donation"),
                            rs.getString("ticket_category")),
                    eventId);
        }
        return jdbcTemplate.query(
                "SELECT " + columns + " FROM metrics_shirt_interests",
                (rs, rowNum) -> new ShirtInterest(
                        rs.getString("name"),
                        rs.getString("cpf"),
                        rs.getString("email"),
                        rs.getString("telefone"),
                        rs.getString("contato"),
                        rs.getString("emergency_phone"),
                        rs.getString("cidade"),
                        rs.getString("college"),
                        rs.getString("company"),
                        rs.getString("professional_status"),
                        rs.getString("ticket"),
                        rs.getBoolean("sigaa"),
                        rs.getString("status"),
                        rs.getString("shirt"),
                        rs.getString("donation"),
                        rs.getString("ticket_category")));
    }

    private long count(String sql) {
        Long value = jdbcTemplate.queryForObject(sql, Long.class);
        return value != null ? value : 0;
    }
}
