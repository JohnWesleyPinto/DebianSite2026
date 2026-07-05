package sistema_checkin_debianday.sistema_checkin_debianday.checkin.dto;

import sistema_checkin_debianday.sistema_checkin_debianday.activity.dto.ActivityResponseDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.checkin.CheckInType;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.dto.TicketResponseDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.user.dto.UserResponseDTO;

import java.time.LocalDateTime;

public record CheckInRecordResponseDTO(
        Long id,
        TicketResponseDTO ticket,
        UserResponseDTO scannedByUser,
        ActivityResponseDTO activity,
        LocalDateTime timestamp,
        CheckInType type,
        Boolean success,
        String failureReason,
        /**
         * Indica se a doação (alimento ou PIX) já havia sido registrada
         * em check-in anterior do mesmo dia — evitando cobrar novamente na tarde.
         */
        Boolean donationAlreadyRegistered
) {}
