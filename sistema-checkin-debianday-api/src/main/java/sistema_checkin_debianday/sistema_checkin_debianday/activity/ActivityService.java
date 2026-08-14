package sistema_checkin_debianday.sistema_checkin_debianday.activity;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import sistema_checkin_debianday.sistema_checkin_debianday.activity.dto.ActivityRegistrationRequestDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.activity.dto.ActivityRegistrationResponseDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.activity.dto.ActivityRequestDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.activity.dto.ActivityResponseDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.activity.mapper.ActivityMapper;
import sistema_checkin_debianday.sistema_checkin_debianday.activity.mapper.ActivityRegistrationMapper;
import sistema_checkin_debianday.sistema_checkin_debianday.core.export.ParticipantListPdfExporter;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.Ticket;
import sistema_checkin_debianday.sistema_checkin_debianday.user.User;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ActivityService {

    private final ActivityRepository activityRepository;
    private final ActivityRegistrationRepository activityRegistrationRepository;
    private final ActivityMapper activityMapper;
    private final ActivityRegistrationMapper activityRegistrationMapper;
    private final sistema_checkin_debianday.sistema_checkin_debianday.core.qrcode.QRCodeService qrCodeService;
    private final ParticipantListPdfExporter participantListPdfExporter;

    @Value("${app.frontend-url}")
    private String frontendUrl;

    public byte[] generateQrCodeActivity(Long id) {
        Activity activity = activityRepository.findByIdAndDeletedAtIsNull(id)
                .orElseThrow(() -> new RuntimeException("Atividade não encontrada"));

        String qrContent = frontendUrl.replaceAll("/+$", "") + "/atividades/" + activity.getId()
                + "/registrar-presenca";

        try {
            return qrCodeService.generateQRCode(qrContent, 300, 300);
        } catch (Exception e) {
            throw new RuntimeException("Erro ao gerar o QR Code da Atividade", e);
        }
    }

    public void generateQrCodeActivityStream(Long id, java.io.OutputStream outputStream) {
        Activity activity = activityRepository.findByIdAndDeletedAtIsNull(id)
                .orElseThrow(() -> new RuntimeException("Atividade não encontrada"));

        String qrContent = frontendUrl.replaceAll("/+$", "") + "/atividades/" + activity.getId()
                + "/registrar-presenca";

        try {
            qrCodeService.generateQRCodeStream(qrContent, 300, 300, outputStream);
        } catch (Exception e) {
            throw new RuntimeException("Erro ao gerar o QR Code da Atividade", e);
        }
    }

    public List<ActivityResponseDTO> findAllActivities() {
        return findAllActivities(null);
    }

    public List<ActivityResponseDTO> findAllActivities(String search) {
        return findAllActivities(search, true);
    }

    public List<ActivityResponseDTO> findAllActivities(String search, boolean includeBlocked) {
        List<Activity> activities = activityRepository.findByDeletedAtIsNull();
        if (!includeBlocked) {
            activities = activities.stream()
                    .filter(a -> a.getStatus() != ActivityStatus.BLOCKED)
                    .collect(Collectors.toList());
        }
        if (search != null && !search.isBlank()) {
            String cleanSearch = search.toLowerCase().trim();
            activities = activities.stream()
                    .filter(a -> a.getTitle().toLowerCase().contains(cleanSearch)
                            || a.getDescription().toLowerCase().contains(cleanSearch)
                            || a.getSpeaker().toLowerCase().contains(cleanSearch)
                            || a.getLocation().toLowerCase().contains(cleanSearch))
                    .collect(Collectors.toList());
        }
        return activities.stream()
                .map(activityMapper::toDto)
                .collect(Collectors.toList());
    }

    public Optional<ActivityResponseDTO> findActivityById(Long id) {
        return activityRepository.findByIdAndDeletedAtIsNull(id).map(activityMapper::toDto);
    }

    @Transactional(readOnly = true)
    public byte[] exportActivityParticipantsPdf(Long activityId) {
        Activity activity = activityRepository.findByIdAndDeletedAtIsNull(activityId)
                .orElseThrow(() -> new RuntimeException("Atividade não encontrada"));
        List<ParticipantListPdfExporter.ParticipantRow> rows = activityRegistrationRepository
                .findByActivityIdAndDeletedAtIsNullOrderByTicket_Participant_NameAsc(activityId)
                .stream()
                .map(this::toParticipantRow)
                .collect(Collectors.toList());

        return participantListPdfExporter.export(
                "Lista de inscritos da atividade",
                activity.getTitle() + " - " + activity.getLocation(),
                rows);
    }

    @Transactional
    public ActivityResponseDTO saveActivity(ActivityRequestDTO dto) {
        Activity activity = activityMapper.toEntity(dto);
        Activity savedActivity = activityRepository.save(activity);
        return activityMapper.toDto(savedActivity);
    }

    @Transactional
    public void deleteActivityById(Long id) {
        activityRepository.findByIdAndDeletedAtIsNull(id).ifPresent(activity -> {
            activity.setDeletedAt(LocalDateTime.now());
            activityRepository.save(activity);
        });
    }

    @Transactional
    public ActivityResponseDTO updateActivity(Long id, ActivityRequestDTO dto) {
        return activityRepository.findByIdAndDeletedAtIsNull(id)
                .map(existingActivity -> {
                    activityMapper.updateEntityFromDto(dto, existingActivity);
                    Activity savedActivity = activityRepository.save(existingActivity);
                    return activityMapper.toDto(savedActivity);
                })
                .orElse(null);
    }

    public List<ActivityRegistrationResponseDTO> findAllRegistrations() {
        return activityRegistrationRepository.findByDeletedAtIsNull().stream()
                .map(activityRegistrationMapper::toDto)
                .collect(Collectors.toList());
    }

    private ParticipantListPdfExporter.ParticipantRow toParticipantRow(ActivityRegistration registration) {
        Ticket ticket = registration.getTicket();
        User participant = ticket != null ? ticket.getParticipant() : null;
        return new ParticipantListPdfExporter.ParticipantRow(
                ParticipantListPdfExporter.value(participant != null ? participant.getName() : null),
                ParticipantListPdfExporter.value(participant != null ? participant.getCpf() : null),
                ParticipantListPdfExporter.value(ticket != null ? ticket.getTicketCode() : null),
                participant != null ? ParticipantListPdfExporter.yesNo(participant.isSigaa()) : "Não informado",
                ParticipantListPdfExporter.value(ticket != null ? ticket.getStatus() : null),
                ticket != null && ticket.isWantsShirt()
                        ? ParticipantListPdfExporter.value(ticket.getShirtSize())
                        : "Não",
                ParticipantListPdfExporter.value(ticket != null ? ticket.getDonationType() : null),
                ParticipantListPdfExporter.value(
                        ticket != null && ticket.getTicketCategory() != null
                                ? ticket.getTicketCategory().getName()
                                : null));
    }

    public List<ActivityRegistrationResponseDTO> findRegistrationsByParticipantId(Long participantId) {
        return activityRegistrationRepository.findByTicket_Participant_IdAndDeletedAtIsNull(participantId).stream()
                .map(activityRegistrationMapper::toDto)
                .collect(Collectors.toList());
    }

    public Optional<ActivityRegistrationResponseDTO> findRegistrationById(Long id) {
        return activityRegistrationRepository.findByIdAndDeletedAtIsNull(id).map(activityRegistrationMapper::toDto);
    }

    @Transactional
    public ActivityRegistrationResponseDTO saveRegistration(ActivityRegistrationRequestDTO dto) {
        ActivityRegistration registration = activityRegistrationMapper.toEntity(dto);
        ActivityRegistration savedRegistration = activityRegistrationRepository.save(registration);
        return activityRegistrationMapper.toDto(savedRegistration);
    }

    @Transactional
    public ActivityRegistrationResponseDTO updateRegistration(Long id, ActivityRegistrationRequestDTO dto) {
        return activityRegistrationRepository.findByIdAndDeletedAtIsNull(id)
                .map(existingRegistration -> {
                    activityRegistrationMapper.updateEntityFromDto(dto, existingRegistration);
                    ActivityRegistration savedRegistration = activityRegistrationRepository.save(existingRegistration);
                    return activityRegistrationMapper.toDto(savedRegistration);
                })
                .orElse(null);
    }

    @Transactional
    public void deleteRegistrationById(Long id) {
        activityRegistrationRepository.findByIdAndDeletedAtIsNull(id).ifPresent(registration -> {
            registration.setDeletedAt(LocalDateTime.now());
            activityRegistrationRepository.save(registration);
        });
    }
}
