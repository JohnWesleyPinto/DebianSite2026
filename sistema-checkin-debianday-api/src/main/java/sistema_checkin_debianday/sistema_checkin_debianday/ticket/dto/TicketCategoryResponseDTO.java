package sistema_checkin_debianday.sistema_checkin_debianday.ticket.dto;

import sistema_checkin_debianday.sistema_checkin_debianday.event.dto.EventResponseDTO;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record TicketCategoryResponseDTO(
        Long id,
        EventResponseDTO event,
        String name,
        BigDecimal price,
        Integer maxCapacity,
        Integer soldQuantity,
        LocalDateTime createdAt
) {}
