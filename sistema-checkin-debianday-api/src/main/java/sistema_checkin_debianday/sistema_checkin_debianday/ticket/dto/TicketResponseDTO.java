package sistema_checkin_debianday.sistema_checkin_debianday.ticket.dto;

import sistema_checkin_debianday.sistema_checkin_debianday.ticket.TicketStatus;
import sistema_checkin_debianday.sistema_checkin_debianday.user.dto.UserResponseDTO;

import java.time.LocalDateTime;

public record TicketResponseDTO(
        Long id,
        String ticketCode,
        TicketCategoryResponseDTO ticketCategory,
        UserResponseDTO participant,
        TicketStatus status,
        String qrCodePayload,
        LocalDateTime purchasedAt,
        LocalDateTime checkedInAt,
        LocalDateTime checkedOutAt,
        Boolean wantsShirt,
        String shirtSize,
        String shirtColor,
        String shirtReceiptUrl,
        String donationType
) {}
