package sistema_checkin_debianday.sistema_checkin_debianday.event.dto;

import sistema_checkin_debianday.sistema_checkin_debianday.event.EventStatus;
import java.time.LocalDateTime;

public record EventRequestDTO(
        Long organizerId,
        String title,
        String description,
        String location,
        LocalDateTime startDateTime,
        LocalDateTime endDateTime,
        EventStatus status
) {}
