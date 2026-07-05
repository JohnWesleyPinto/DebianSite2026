package sistema_checkin_debianday.sistema_checkin_debianday.checkin.dto;

import sistema_checkin_debianday.sistema_checkin_debianday.checkin.CheckInType;

public record CheckInScanRequestDTO(
        Long ticketId,
        Long activityId,
        Long scannedByUserId,
        CheckInType type,
        String cpf,
        /**
         * Tipo de contribuição informada pelo operador no check-in.
         * Valores aceitos: "FOOD" (2kg alimento) ou "PIX".
         * Null quando já foi registrado anteriormente.
         */
        String donationType
) {}
