package sistema_checkin_debianday.sistema_checkin_debianday.event.dto;

import sistema_checkin_debianday.sistema_checkin_debianday.event.EventStatus;
import sistema_checkin_debianday.sistema_checkin_debianday.user.dto.UserResponseDTO;

import java.time.LocalDateTime;

public record EventResponseDTO(
        Long id,
        UserResponseDTO organizer,
        String title,
        String description,
        String location,
        LocalDateTime startDateTime,
        LocalDateTime endDateTime,
        EventStatus status,
        LocalDateTime createdAt
) {}
