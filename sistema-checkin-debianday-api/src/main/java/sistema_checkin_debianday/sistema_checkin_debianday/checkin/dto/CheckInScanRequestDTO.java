package sistema_checkin_debianday.sistema_checkin_debianday.checkin.dto;

import sistema_checkin_debianday.sistema_checkin_debianday.checkin.CheckInType;

public record CheckInScanRequestDTO(
        Long ticketId,
        Long activityId,
        Long scannedByUserId,
        CheckInType type,
        String cpf
) {}
