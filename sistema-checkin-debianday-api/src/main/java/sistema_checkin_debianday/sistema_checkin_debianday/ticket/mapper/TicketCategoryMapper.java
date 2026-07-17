package sistema_checkin_debianday.sistema_checkin_debianday.ticket.mapper;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import sistema_checkin_debianday.sistema_checkin_debianday.event.Event;
import sistema_checkin_debianday.sistema_checkin_debianday.event.EventRepository;
import sistema_checkin_debianday.sistema_checkin_debianday.event.mapper.EventMapper;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.TicketCategory;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.dto.TicketCategoryRequestDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.dto.TicketCategoryResponseDTO;

@Component
@RequiredArgsConstructor
public class TicketCategoryMapper {

    private final EventRepository eventRepository;
    private final EventMapper eventMapper;

    public TicketCategory toEntity(TicketCategoryRequestDTO dto) {
        if (dto == null) {
            return null;
        }

        Event event = null;
        if (dto.eventId() != null) {
            event = eventRepository.findByIdAndDeletedAtIsNull(dto.eventId())
                    .orElseThrow(() -> new IllegalArgumentException("Event not found"));
        }

        return TicketCategory.builder()
                .event(event)
                .name(dto.name())
                .price(dto.price())
                .maxCapacity(dto.maxCapacity())
                .soldQuantity(dto.soldQuantity())
                .build();
    }

    public TicketCategoryResponseDTO toDto(TicketCategory entity) {
        if (entity == null) {
            return null;
        }

        return new TicketCategoryResponseDTO(
                entity.getId(),
                eventMapper.toDto(entity.getEvent()),
                entity.getName(),
                entity.getPrice(),
                entity.getMaxCapacity(),
                entity.getSoldQuantity(),
                entity.getCreatedAt()
        );
    }

    public TicketCategory updateEntityFromDto(TicketCategoryRequestDTO dto, TicketCategory entity) {
        if (dto == null || entity == null) {
            return entity;
        }
        if (dto.eventId() != null) {
            Event event = eventRepository.findByIdAndDeletedAtIsNull(dto.eventId())
                    .orElseThrow(() -> new IllegalArgumentException("Event not found"));
            entity.setEvent(event);
        }
        if (dto.name() != null) {
            entity.setName(dto.name());
        }
        if (dto.price() != null) {
            entity.setPrice(dto.price());
        }
        if (dto.maxCapacity() != null) {
            entity.setMaxCapacity(dto.maxCapacity());
        }
        if (dto.soldQuantity() != null) {
            entity.setSoldQuantity(dto.soldQuantity());
        }
        return entity;
    }
}
