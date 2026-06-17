package sistema_checkin_debianday.sistema_checkin_debianday.checkin.dto;

import sistema_checkin_debianday.sistema_checkin_debianday.checkin.CheckInType;
import java.time.LocalDateTime;

public record CheckInRecordRequestDTO(
        Long ticketId,
        Long scannedByUserId,
        Long activityId,
        LocalDateTime timestamp,
        CheckInType type,
        Boolean success,
        String failureReason
) {}
