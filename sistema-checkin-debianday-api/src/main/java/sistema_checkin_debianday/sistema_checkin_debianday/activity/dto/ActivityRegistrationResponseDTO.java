package sistema_checkin_debianday.sistema_checkin_debianday.activity.dto;

import sistema_checkin_debianday.sistema_checkin_debianday.ticket.dto.TicketResponseDTO;

import java.time.LocalDateTime;

public record ActivityRegistrationResponseDTO(
        Long id,
        ActivityResponseDTO activity,
        TicketResponseDTO ticket,
        LocalDateTime registeredAt,
        LocalDateTime checkedInAt,
        LocalDateTime checkedOutAt
) {}
