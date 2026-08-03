package sistema_checkin_debianday.sistema_checkin_debianday.ticket.dto;

import sistema_checkin_debianday.sistema_checkin_debianday.ticket.TicketStatus;
import java.time.LocalDateTime;

public record TicketRequestDTO(
        Long ticketCategoryId,
        Long participantId,
        TicketStatus status,
        String qrCodePayload,
        LocalDateTime purchasedAt,
        Boolean wantsShirt,
        String shirtSize,
        String shirtColor,
        String shirtReceiptUrl
) {}
