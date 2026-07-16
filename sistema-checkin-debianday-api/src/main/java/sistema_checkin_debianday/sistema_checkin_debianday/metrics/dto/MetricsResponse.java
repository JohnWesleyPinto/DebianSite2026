package sistema_checkin_debianday.sistema_checkin_debianday.metrics.dto;

import java.util.List;

public record MetricsResponse(
        long totalRegistrations,
        long periodRegistrations,
        List<EventVacancy> eventVacancies,
        List<ActivityVacancy> activityVacancies,
        List<ShirtInterest> shirtInterests
) {
    public record EventVacancy(
            Long eventId,
            String eventTitle,
            Long categoryId,
            String categoryName,
            int remainingVacancies
    ) {}

    public record ActivityVacancy(
            Long activityId,
            String activityTitle,
            String eventTitle,
            int capacity,
            int registered,
            Integer remainingVacancies
    ) {}

    public record ShirtInterest(
            String name,
            String cpf,
            String email,
            String telefone,
            String contato,
            String emergencyPhone,
            String cidade,
            String college,
            String company,
            String professionalStatus,
            String ticket,
            boolean sigaa,
            String status,
            String shirt,
            String donation,
            String ticketCategory
    ) {}
}
