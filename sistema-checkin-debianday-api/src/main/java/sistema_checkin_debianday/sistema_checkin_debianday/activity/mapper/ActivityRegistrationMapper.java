package sistema_checkin_debianday.sistema_checkin_debianday.activity.mapper;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import sistema_checkin_debianday.sistema_checkin_debianday.activity.Activity;
import sistema_checkin_debianday.sistema_checkin_debianday.activity.ActivityRegistration;
import sistema_checkin_debianday.sistema_checkin_debianday.activity.ActivityRepository;
import sistema_checkin_debianday.sistema_checkin_debianday.activity.dto.ActivityRegistrationRequestDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.activity.dto.ActivityRegistrationResponseDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.Ticket;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.TicketRepository;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.mapper.TicketMapper;

@Component
@RequiredArgsConstructor
public class ActivityRegistrationMapper {

    private final ActivityRepository activityRepository;
    private final TicketRepository ticketRepository;
    private final ActivityMapper activityMapper;
    private final TicketMapper ticketMapper;

    public ActivityRegistration toEntity(ActivityRegistrationRequestDTO dto) {
        if (dto == null) {
            return null;
        }

        Activity activity = null;
        if (dto.activityId() != null) {
            activity = activityRepository.findByIdAndDeletedAtIsNull(dto.activityId())
                    .orElseThrow(() -> new IllegalArgumentException("Activity not found"));
            activity.ensureRegistrationOpen();
        }

        Ticket ticket = null;
        if (dto.ticketId() != null) {
            ticket = ticketRepository.findByIdAndDeletedAtIsNull(dto.ticketId())
                    .orElseThrow(() -> new IllegalArgumentException("Ticket not found"));
        }

        return ActivityRegistration.builder()
                .activity(activity)
                .ticket(ticket)
                .registeredAt(dto.registeredAt())
                .build();
    }

    public ActivityRegistrationResponseDTO toDto(ActivityRegistration entity) {
        if (entity == null) {
            return null;
        }

        return new ActivityRegistrationResponseDTO(
                entity.getId(),
                activityMapper.toDto(entity.getActivity()),
                ticketMapper.toDto(entity.getTicket()),
                entity.getRegisteredAt(),
                entity.getCheckedInAt(),
                entity.getCheckedOutAt()
        );
    }

    public ActivityRegistration updateEntityFromDto(ActivityRegistrationRequestDTO dto, ActivityRegistration entity) {
        if (dto == null || entity == null) {
            return entity;
        }
        if (dto.activityId() != null) {
            Activity activity = activityRepository.findByIdAndDeletedAtIsNull(dto.activityId())
                    .orElseThrow(() -> new IllegalArgumentException("Activity not found"));
            activity.ensureRegistrationOpen();
            entity.setActivity(activity);
        }
        if (dto.ticketId() != null) {
            Ticket ticket = ticketRepository.findByIdAndDeletedAtIsNull(dto.ticketId())
                    .orElseThrow(() -> new IllegalArgumentException("Ticket not found"));
            entity.setTicket(ticket);
        }
        if (dto.registeredAt() != null) {
            entity.setRegisteredAt(dto.registeredAt());
        }
        return entity;
    }
}
