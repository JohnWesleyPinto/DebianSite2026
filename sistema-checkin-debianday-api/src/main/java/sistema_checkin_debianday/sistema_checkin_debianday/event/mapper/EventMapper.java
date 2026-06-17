package sistema_checkin_debianday.sistema_checkin_debianday.event.mapper;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import sistema_checkin_debianday.sistema_checkin_debianday.event.Event;
import sistema_checkin_debianday.sistema_checkin_debianday.event.dto.EventRequestDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.event.dto.EventResponseDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.user.User;
import sistema_checkin_debianday.sistema_checkin_debianday.user.UserRepository;
import sistema_checkin_debianday.sistema_checkin_debianday.user.mapper.UserMapper;

@Component
@RequiredArgsConstructor
public class EventMapper {

    private final UserRepository userRepository;
    private final UserMapper userMapper;

    public Event toEntity(EventRequestDTO dto) {
        if (dto == null) {
            return null;
        }
        
        User organizer = null;
        if (dto.organizerId() != null) {
            organizer = userRepository.findById(dto.organizerId())
                    .orElseThrow(() -> new IllegalArgumentException("Organizer not found"));
        }

        return Event.builder()
                .organizer(organizer)
                .title(dto.title())
                .description(dto.description())
                .location(dto.location())
                .startDateTime(dto.startDateTime())
                .endDateTime(dto.endDateTime())
                .status(dto.status())
                .build();
    }

    public EventResponseDTO toDto(Event entity) {
        if (entity == null) {
            return null;
        }
        return new EventResponseDTO(
                entity.getId(),
                userMapper.toDto(entity.getOrganizer()),
                entity.getTitle(),
                entity.getDescription(),
                entity.getLocation(),
                entity.getStartDateTime(),
                entity.getEndDateTime(),
                entity.getStatus(),
                entity.getCreatedAt()
        );
    }

    public Event updateEntityFromDto(EventRequestDTO dto, Event entity) {
        if (dto == null || entity == null) {
            return entity;
        }
        if (dto.organizerId() != null) {
            User organizer = userRepository.findById(dto.organizerId())
                    .orElseThrow(() -> new IllegalArgumentException("Organizer not found"));
            entity.setOrganizer(organizer);
        }
        if (dto.title() != null) {
            entity.setTitle(dto.title());
        }
        if (dto.description() != null) {
            entity.setDescription(dto.description());
        }
        if (dto.location() != null) {
            entity.setLocation(dto.location());
        }
        if (dto.startDateTime() != null) {
            entity.setStartDateTime(dto.startDateTime());
        }
        if (dto.endDateTime() != null) {
            entity.setEndDateTime(dto.endDateTime());
        }
        if (dto.status() != null) {
            entity.setStatus(dto.status());
        }
        return entity;
    }
}
