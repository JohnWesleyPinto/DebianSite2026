package sistema_checkin_debianday.sistema_checkin_debianday.metrics;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import org.junit.jupiter.api.Test;

class MetricsServiceTest {

    @Test
    void totalRegistrationsIgnoresDateFilterAndPeriodRegistrationsUsesIt() {
        MetricsRepository repository = mock(MetricsRepository.class);
        MetricsService service = new MetricsService(repository);
        LocalDate from = LocalDate.of(2026, 7, 1);
        LocalDate to = LocalDate.of(2026, 7, 15);

        when(repository.countTickets(10L)).thenReturn(100L);
        when(repository.countTicketsBetween(
                10L,
                LocalDateTime.of(2026, 7, 1, 0, 0),
                LocalDateTime.of(2026, 7, 16, 0, 0))).thenReturn(12L);
        when(repository.eventVacancies(10L)).thenReturn(List.of());
        when(repository.activityVacancies(10L)).thenReturn(List.of());
        when(repository.shirtInterests(10L)).thenReturn(List.of());

        var metrics = service.getMetrics(10L, from, to);

        assertThat(metrics.totalRegistrations()).isEqualTo(100L);
        assertThat(metrics.periodRegistrations()).isEqualTo(12L);
        verify(repository).countTickets(10L);
        verify(repository).countTicketsBetween(
                10L,
                LocalDateTime.of(2026, 7, 1, 0, 0),
                LocalDateTime.of(2026, 7, 16, 0, 0));
    }
}
