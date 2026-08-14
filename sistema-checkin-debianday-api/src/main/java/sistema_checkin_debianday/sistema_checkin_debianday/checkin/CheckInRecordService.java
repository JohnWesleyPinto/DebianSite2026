package sistema_checkin_debianday.sistema_checkin_debianday.checkin;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import sistema_checkin_debianday.sistema_checkin_debianday.core.utils.CpfValidator;
import sistema_checkin_debianday.sistema_checkin_debianday.checkin.dto.CheckInRecordRequestDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.checkin.dto.CheckInRecordResponseDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.checkin.mapper.CheckInRecordMapper;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;
import java.time.LocalDateTime;

import sistema_checkin_debianday.sistema_checkin_debianday.ticket.Ticket;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.TicketRepository;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.TicketStatus;
import sistema_checkin_debianday.sistema_checkin_debianday.user.User;
import sistema_checkin_debianday.sistema_checkin_debianday.user.UserRepository;
import sistema_checkin_debianday.sistema_checkin_debianday.event.Event;
import sistema_checkin_debianday.sistema_checkin_debianday.event.EventStatus;
import sistema_checkin_debianday.sistema_checkin_debianday.activity.Activity;
import sistema_checkin_debianday.sistema_checkin_debianday.activity.ActivityRepository;
import sistema_checkin_debianday.sistema_checkin_debianday.activity.ActivityRegistration;
import sistema_checkin_debianday.sistema_checkin_debianday.activity.ActivityRegistrationRepository;
import sistema_checkin_debianday.sistema_checkin_debianday.checkin.dto.CheckInScanRequestDTO;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CheckInRecordService {

    private final CheckInRecordRepository checkInRecordRepository;
    private final CheckInRecordMapper checkInRecordMapper;
    private final TicketRepository ticketRepository;
    private final UserRepository userRepository;
    private final ActivityRepository activityRepository;
    private final ActivityRegistrationRepository activityRegistrationRepository;

    public List<CheckInRecordResponseDTO> findAll() {
        return checkInRecordRepository.findAll().stream()
                .map(checkInRecordMapper::toDto)
                .collect(Collectors.toList());
    }

    public Optional<CheckInRecordResponseDTO> findById(Long id) {
        return checkInRecordRepository.findById(id).map(checkInRecordMapper::toDto);
    }

    @Transactional
    public CheckInRecordResponseDTO save(CheckInRecordRequestDTO dto) {
        return save(dto, null);
    }

    @Transactional
    public CheckInRecordResponseDTO save(CheckInRecordRequestDTO dto, User authenticatedUser) {
        CheckInRecord record = checkInRecordMapper.toEntity(dto, authenticatedUser);
        CheckInRecord savedRecord = checkInRecordRepository.save(record);
        return checkInRecordMapper.toDto(savedRecord);
    }

    @Transactional
    public void deleteById(Long id) {
        CheckInRecord record = checkInRecordRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Registro de check-in não encontrado"));
        Long ticketId = record.getTicket() != null ? record.getTicket().getId() : null;
        boolean eventRecord = record.getActivity() == null;

        checkInRecordRepository.delete(record);
        checkInRecordRepository.flush();

        if (ticketId != null && eventRecord) {
            refreshTicketEventStatus(ticketId);
        }
    }

    @Transactional
    public CheckInRecordResponseDTO processScan(CheckInScanRequestDTO request) {
        return processScan(request, null);
    }

    @Transactional
    public CheckInRecordResponseDTO processScan(CheckInScanRequestDTO request, User authenticatedUser) {
        Ticket ticket = null;
        User operator = authenticatedUser;

        if (request.ticketId() != null) {
            ticket = ticketRepository.findByIdAndDeletedAtIsNull(request.ticketId())
                    .orElseThrow(() -> new RuntimeException("Ticket não encontrado"));
        } else if (request.cpf() != null && !request.cpf().isBlank()) {
            if (!CpfValidator.isValid(request.cpf())) {
                throw new RuntimeException("CPF inválido");
            }
            String cleanedCpf = CpfValidator.clean(request.cpf());
            User participant = userRepository.findByCpf(cleanedCpf)
                    .orElseThrow(() -> new RuntimeException("Usuário com este CPF não cadastrado"));
            ticket = ticketRepository.findByParticipantIdAndDeletedAtIsNull(participant.getId()).stream()
                    .findFirst()
                    .orElseThrow(() -> new RuntimeException("Ticket não encontrado para o usuário"));
        } else if (request.scannedByUserId() != null) {
            ticket = ticketRepository.findByParticipantIdAndDeletedAtIsNull(request.scannedByUserId()).stream()
                    .findFirst()
                    .orElseThrow(() -> new RuntimeException("Ticket não encontrado para o usuário"));
        }

        if (operator == null && request.scannedByUserId() != null) {
            operator = userRepository.findById(request.scannedByUserId())
                    .orElse(null);
        }

        if (ticket != null
                && (ticket.getStatus() == TicketStatus.CANCELLED || ticket.getStatus() == TicketStatus.REFUNDED)) {
            createAndSaveFailedRecord(ticket, operator, null, CheckInType.CHECK_IN, "TICKET_INVALID");
            throw new RuntimeException("Ticket inválido ou cancelado. Check-in negado.");
        }

        Activity activity = null;
        CheckInType determinedType = CheckInType.CHECK_IN;

        if (request.activityId() != null) {
            activity = getActivity(request.activityId());
            if (ticket != null) {
                determinedType = request.type() != null ? request.type()
                        : determineActivityCheckInType(ticket, activity);
                processActivityCheckIn(ticket, activity, determinedType);
            }
        } else {
            if (ticket == null) {
                throw new RuntimeException("Check-in de evento exige um Ticket válido.");
            }
            determinedType = request.type() != null ? request.type()
                    : ((ticket.getStatus() == TicketStatus.USED) ? CheckInType.CHECK_OUT : CheckInType.CHECK_IN);

            // ── Lógica de Doação (Alimento / PIX) ────────────────────────────────
            // Verifica se a doação já foi registrada hoje (para não pedir novamente na
            // tarde)
            boolean donationAlreadyRegistered = ticket.getDonationType() != null;

            // Salva o tipo de doação no ticket (apenas na primeira vez)
            if (!donationAlreadyRegistered && request.donationType() != null && !request.donationType().isBlank()) {
                ticket.setDonationType(request.donationType());
                ticketRepository.save(ticket);
            }

            processEventCheckIn(ticket, determinedType);

            CheckInRecord savedRecord = createAndSaveSuccessRecordRaw(ticket, operator, null, determinedType);
            return buildResponseWithDonationFlag(savedRecord, donationAlreadyRegistered);
        }

        return createAndSaveSuccessRecord(ticket, operator, activity, determinedType);
    }

    @Transactional
    public CheckInRecordResponseDTO processSelfCheckIn(Long eventId, User user) {
        if (user == null) {
            throw new RuntimeException("Faça login para realizar o auto check-in.");
        }

        Ticket ticket = ticketRepository.findForSelfCheckIn(user.getId(), eventId)
                .orElseThrow(() -> new RuntimeException("Você não possui inscrição neste evento."));
        Event event = ticket.getTicketCategory().getEvent();
        LocalDateTime now = LocalDateTime.now();

        if (event.getStatus() != EventStatus.PUBLISHED) {
            throw new RuntimeException("O auto check-in não está disponível para este evento.");
        }
        if (now.isBefore(event.getStartDateTime().minusHours(2))) {
            throw new RuntimeException("O auto check-in abre 2 horas antes do evento.");
        }
        if (now.isAfter(event.getEndDateTime())) {
            throw new RuntimeException("O período de auto check-in deste evento terminou.");
        }
        if (ticket.getStatus() == TicketStatus.USED) {
            throw new RuntimeException("Seu check-in já foi realizado.");
        }

        return processScan(new CheckInScanRequestDTO(
                ticket.getId(), null, user.getId(), CheckInType.CHECK_IN, null, null), user);
    }

    @Transactional
    public CheckInRecordResponseDTO processSelfActivityCheckIn(Long activityId, User user) {
        if (user == null) {
            throw new RuntimeException("Faça login para realizar o auto check-in.");
        }

        Activity activity = getActivity(activityId);
        Ticket ticket = ticketRepository.findForSelfCheckIn(user.getId(), activity.getEvent().getId())
                .orElseThrow(() -> new RuntimeException("Você não possui inscrição no evento desta atividade."));
        LocalDateTime now = LocalDateTime.now();

        activity.ensureRegistrationOpen();
        if (now.isBefore(activity.getStartDateTime().minusMinutes(30))) {
            throw new RuntimeException("O auto check-in abre 30 minutos antes da atividade.");
        }
        if (now.isAfter(activity.getEndDateTime())) {
            throw new RuntimeException("O período de auto check-in desta atividade terminou.");
        }
        if (determineActivityCheckInType(ticket, activity) == CheckInType.CHECK_OUT) {
            throw new RuntimeException("Seu check-in nesta atividade já foi realizado.");
        }

        return processScan(new CheckInScanRequestDTO(
                ticket.getId(), activityId, user.getId(), CheckInType.CHECK_IN, null, null), user);
    }

    private CheckInType determineActivityCheckInType(Ticket ticket, Activity activity) {
        return checkInRecordRepository
                .findFirstByTicketIdAndActivityIdAndSuccessTrueOrderByTimestampDesc(ticket.getId(), activity.getId())
                .map(record -> record.getType() == CheckInType.CHECK_IN ? CheckInType.CHECK_OUT : CheckInType.CHECK_IN)
                .orElse(CheckInType.CHECK_IN);
    }

    private Activity getActivity(Long activityId) {
        return activityRepository.findByIdAndDeletedAtIsNull(activityId)
                .orElseThrow(() -> new RuntimeException("Atividade não encontrada"));
    }

    private void processActivityCheckIn(Ticket ticket, Activity activity, CheckInType type) {
        activity.ensureRegistrationOpen();
        ActivityRegistration registration = activityRegistrationRepository
                .findByTicketIdAndActivityIdAndDeletedAtIsNull(ticket.getId(), activity.getId())
                .orElseGet(() -> ActivityRegistration.builder()
                        .ticket(ticket)
                        .activity(activity)
                        .registeredAt(LocalDateTime.now())
                        .build());

        if (type == CheckInType.CHECK_IN) {
            registration.setCheckedInAt(LocalDateTime.now());
        } else {
            registration.setCheckedOutAt(LocalDateTime.now());
        }
        activityRegistrationRepository.save(registration);
    }

    private void processEventCheckIn(Ticket ticket, CheckInType type) {
        if (type == CheckInType.CHECK_IN) {
            ticket.setCheckedInAt(LocalDateTime.now());
            ticket.setStatus(TicketStatus.USED);
        } else {
            ticket.setCheckedOutAt(LocalDateTime.now());
            ticket.setStatus(TicketStatus.USED_OUT);
        }
        ticketRepository.save(ticket);
    }

    private void refreshTicketEventStatus(Long ticketId) {
        Ticket ticket = ticketRepository.findByIdAndDeletedAtIsNull(ticketId)
                .orElseThrow(() -> new RuntimeException("Ticket não encontrado"));
        List<CheckInRecord> records = checkInRecordRepository
                .findByTicketIdAndActivityIsNullAndSuccessTrueOrderByTimestampAsc(ticketId);

        ticket.setStatus(TicketStatus.ISSUED);
        ticket.setCheckedInAt(null);
        ticket.setCheckedOutAt(null);

        for (CheckInRecord record : records) {
            if (record.getType() == CheckInType.CHECK_IN) {
                ticket.setStatus(TicketStatus.USED);
                ticket.setCheckedInAt(record.getTimestamp());
                ticket.setCheckedOutAt(null);
            } else {
                ticket.setStatus(TicketStatus.USED_OUT);
                ticket.setCheckedOutAt(record.getTimestamp());
            }
        }
        ticketRepository.save(ticket);
    }

    private CheckInRecordResponseDTO createAndSaveSuccessRecord(Ticket ticket, User operator, Activity activity,
            CheckInType type) {
        CheckInRecord savedRecord = createAndSaveSuccessRecordRaw(ticket, operator, activity, type);
        return buildResponseWithDonationFlag(savedRecord, false);
    }

    private CheckInRecord createAndSaveSuccessRecordRaw(Ticket ticket, User operator, Activity activity,
            CheckInType type) {
        CheckInRecord record = CheckInRecord.builder()
                .ticket(ticket)
                .scannedByUser(operator)
                .activity(activity)
                .timestamp(LocalDateTime.now())
                .type(type)
                .success(true)
                .build();
        return checkInRecordRepository.save(record);
    }

    /**
     * Constrói o DTO de resposta enriquecido com o flag de doação já registrada.
     */
    private CheckInRecordResponseDTO buildResponseWithDonationFlag(CheckInRecord record,
            boolean donationAlreadyRegistered) {
        CheckInRecordResponseDTO base = checkInRecordMapper.toDto(record);
        return new CheckInRecordResponseDTO(
                base.id(),
                base.ticket(),
                base.scannedByUser(),
                base.activity(),
                base.timestamp(),
                base.type(),
                base.success(),
                base.failureReason(),
                donationAlreadyRegistered);
    }

    private CheckInRecord createAndSaveFailedRecord(Ticket ticket, User operator, Activity activity, CheckInType type,
            String reason) {
        CheckInRecord record = CheckInRecord.builder()
                .ticket(ticket)
                .scannedByUser(operator)
                .activity(activity)
                .timestamp(LocalDateTime.now())
                .type(type)
                .success(false)
                .failureReason(reason)
                .build();
        return checkInRecordRepository.save(record);
    }
}
