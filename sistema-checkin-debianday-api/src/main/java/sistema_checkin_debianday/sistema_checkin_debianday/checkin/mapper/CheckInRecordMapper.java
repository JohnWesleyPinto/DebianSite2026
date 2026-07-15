package sistema_checkin_debianday.sistema_checkin_debianday.checkin.mapper;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import sistema_checkin_debianday.sistema_checkin_debianday.activity.Activity;
import sistema_checkin_debianday.sistema_checkin_debianday.activity.ActivityRepository;
import sistema_checkin_debianday.sistema_checkin_debianday.activity.mapper.ActivityMapper;
import sistema_checkin_debianday.sistema_checkin_debianday.checkin.CheckInRecord;
import sistema_checkin_debianday.sistema_checkin_debianday.checkin.dto.CheckInRecordRequestDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.checkin.dto.CheckInRecordResponseDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.Ticket;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.TicketRepository;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.mapper.TicketMapper;
import sistema_checkin_debianday.sistema_checkin_debianday.user.User;
import sistema_checkin_debianday.sistema_checkin_debianday.user.UserRepository;
import sistema_checkin_debianday.sistema_checkin_debianday.user.mapper.UserMapper;

@Component
@RequiredArgsConstructor
public class CheckInRecordMapper {

    private final TicketRepository ticketRepository;
    private final UserRepository userRepository;
    private final ActivityRepository activityRepository;

    private final TicketMapper ticketMapper;
    private final UserMapper userMapper;
    private final ActivityMapper activityMapper;

    public CheckInRecord toEntity(CheckInRecordRequestDTO dto) {
        return toEntity(dto, null);
    }

    public CheckInRecord toEntity(CheckInRecordRequestDTO dto, User authenticatedUser) {
        if (dto == null) {
            return null;
        }

        Ticket ticket = null;
        if (dto.ticketId() != null) {
            ticket = ticketRepository.findByIdAndDeletedAtIsNull(dto.ticketId())
                    .orElseThrow(() -> new IllegalArgumentException("Ticket not found"));
        }

        User scannedByUser = authenticatedUser;
        if (scannedByUser == null && dto.scannedByUserId() != null) {
            scannedByUser = userRepository.findById(dto.scannedByUserId())
                    .orElseThrow(() -> new IllegalArgumentException("User not found"));
        }

        Activity activity = null;
        if (dto.activityId() != null) {
            activity = activityRepository.findByIdAndDeletedAtIsNull(dto.activityId())
                    .orElseThrow(() -> new IllegalArgumentException("Activity not found"));
        }

        return CheckInRecord.builder()
                .ticket(ticket)
                .scannedByUser(scannedByUser)
                .activity(activity)
                .timestamp(dto.timestamp())
                .type(dto.type())
                .success(dto.success())
                .failureReason(dto.failureReason())
                .build();
    }

    public CheckInRecordResponseDTO toDto(CheckInRecord entity) {
        if (entity == null) {
            return null;
        }

        return new CheckInRecordResponseDTO(
                entity.getId(),
                ticketMapper.toDto(entity.getTicket()),
                userMapper.toDto(entity.getScannedByUser()),
                activityMapper.toDto(entity.getActivity()),
                entity.getTimestamp(),
                entity.getType(),
                entity.getSuccess(),
                entity.getFailureReason(),
                null // donationAlreadyRegistered is computed by CheckInRecordService
        );
    }
}
