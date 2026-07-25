package sistema_checkin_debianday.sistema_checkin_debianday.activity.mapper;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import sistema_checkin_debianday.sistema_checkin_debianday.activity.Activity;
import sistema_checkin_debianday.sistema_checkin_debianday.activity.ActivityStatus;
import sistema_checkin_debianday.sistema_checkin_debianday.activity.dto.ActivityRequestDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.activity.dto.ActivityResponseDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.event.Event;
import sistema_checkin_debianday.sistema_checkin_debianday.event.EventRepository;
import sistema_checkin_debianday.sistema_checkin_debianday.event.mapper.EventMapper;

@Component
@RequiredArgsConstructor
public class ActivityMapper {

    private final EventRepository eventRepository;
    private final EventMapper eventMapper;

    public Activity toEntity(ActivityRequestDTO dto) {
        if (dto == null) {
            return null;
        }

        Event event = null;
        if (dto.eventId() != null) {
            event = eventRepository.findByIdAndDeletedAtIsNull(dto.eventId())
                    .orElseThrow(() -> new IllegalArgumentException("Event not found"));
        }

        return Activity.builder()
                .event(event)
                .title(dto.title())
                .description(dto.description())
                .speaker(dto.speaker())
                .startDateTime(dto.startDateTime())
                .endDateTime(dto.endDateTime())
                .location(dto.location())
                .maxCapacity(dto.maxCapacity())
                .type(dto.type())
                .status(dto.status() != null ? dto.status() : ActivityStatus.OPEN)
                .build();
    }

    public ActivityResponseDTO toDto(Activity entity) {
        if (entity == null) {
            return null;
        }

        return new ActivityResponseDTO(
                entity.getId(),
                eventMapper.toDto(entity.getEvent()),
                entity.getTitle(),
                entity.getDescription(),
                entity.getSpeaker(),
                entity.getStartDateTime(),
                entity.getEndDateTime(),
                entity.getLocation(),
                entity.getMaxCapacity(),
                entity.getType(),
                entity.getStatus(),
                entity.getCreatedAt()
        );
    }

    public Activity updateEntityFromDto(ActivityRequestDTO dto, Activity entity) {
        if (dto == null || entity == null) {
            return entity;
        }
        if (dto.eventId() != null) {
            Event event = eventRepository.findByIdAndDeletedAtIsNull(dto.eventId())
                    .orElseThrow(() -> new IllegalArgumentException("Event not found"));
            entity.setEvent(event);
        }
        if (dto.title() != null) {
            entity.setTitle(dto.title());
        }
        if (dto.description() != null) {
            entity.setDescription(dto.description());
        }
        if (dto.speaker() != null) {
            entity.setSpeaker(dto.speaker());
        }
        if (dto.startDateTime() != null) {
            entity.setStartDateTime(dto.startDateTime());
        }
        if (dto.endDateTime() != null) {
            entity.setEndDateTime(dto.endDateTime());
        }
        if (dto.location() != null) {
            entity.setLocation(dto.location());
        }
        if (dto.maxCapacity() != null) {
            entity.setMaxCapacity(dto.maxCapacity());
        }
        if (dto.type() != null) {
            entity.setType(dto.type());
        }
        if (dto.status() != null) {
            entity.setStatus(dto.status());
        }
        return entity;
    }
}
