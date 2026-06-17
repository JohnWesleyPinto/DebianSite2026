package sistema_checkin_debianday.sistema_checkin_debianday.ticket.dto;

import java.math.BigDecimal;

public record TicketCategoryRequestDTO(
        Long eventId,
        String name,
        BigDecimal price,
        Integer maxCapacity,
        Integer soldQuantity
) {}
