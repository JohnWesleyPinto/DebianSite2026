package sistema_checkin_debianday.sistema_checkin_debianday.metrics;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import sistema_checkin_debianday.sistema_checkin_debianday.metrics.dto.MetricsResponse;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class MetricsService {

    private final MetricsRepository metricsRepository;

    public MetricsResponse getMetrics(Long eventId, LocalDate from, LocalDate to) {
        LocalDateTime fromDateTime = from != null ? from.atStartOfDay() : null;
        LocalDateTime toDateTime = to != null ? to.plusDays(1).atStartOfDay() : null;
        long registrations = countPeriod(eventId, fromDateTime, toDateTime);

        return new MetricsResponse(
                registrations,
                registrations,
                metricsRepository.eventVacancies(eventId),
                metricsRepository.activityVacancies(eventId),
                metricsRepository.shirtInterests(eventId));
    }

    private long countPeriod(Long eventId, LocalDateTime from, LocalDateTime to) {
        if (from != null && to != null) {
            return metricsRepository.countTicketsBetween(eventId, from, to);
        }
        if (from != null) {
            return metricsRepository.countTicketsFrom(eventId, from);
        }
        if (to != null) {
            return metricsRepository.countTicketsUntil(eventId, to);
        }
        return metricsRepository.countTickets(eventId);
    }
}
