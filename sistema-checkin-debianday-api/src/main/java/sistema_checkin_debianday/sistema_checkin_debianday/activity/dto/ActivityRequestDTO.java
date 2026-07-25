package sistema_checkin_debianday.sistema_checkin_debianday.activity.dto;

import sistema_checkin_debianday.sistema_checkin_debianday.activity.ActivityStatus;

import java.time.LocalDateTime;

public record ActivityRequestDTO(
        Long eventId,
        String title,
        String description,
        String speaker,
        LocalDateTime startDateTime,
        LocalDateTime endDateTime,
        String location,
        Integer maxCapacity,
        String type,
        ActivityStatus status
) {}
