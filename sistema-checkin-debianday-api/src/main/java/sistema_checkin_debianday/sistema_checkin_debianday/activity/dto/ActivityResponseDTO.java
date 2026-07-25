package sistema_checkin_debianday.sistema_checkin_debianday.activity.dto;

import sistema_checkin_debianday.sistema_checkin_debianday.activity.ActivityStatus;
import sistema_checkin_debianday.sistema_checkin_debianday.event.dto.EventResponseDTO;

import java.time.LocalDateTime;

public record ActivityResponseDTO(
        Long id,
        EventResponseDTO event,
        String title,
        String description,
        String speaker,
        LocalDateTime startDateTime,
        LocalDateTime endDateTime,
        String location,
        Integer maxCapacity,
        String type,
        ActivityStatus status,
        LocalDateTime createdAt
) {}
