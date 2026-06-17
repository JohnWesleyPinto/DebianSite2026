package sistema_checkin_debianday.sistema_checkin_debianday.activity.dto;

import java.time.LocalDateTime;

public record ActivityRegistrationRequestDTO(
        Long activityId,
        Long ticketId,
        LocalDateTime registeredAt
) {}
