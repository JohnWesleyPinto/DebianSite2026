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

@Service
@RequiredArgsConstructor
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
        Activity activity = activityRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Atividade não encontrada"));

        String qrContent = frontendUrl + "/atividades/" + activity.getId() + "/registrar-presenca";

        try {
            return qrCodeService.generateQRCode(qrContent, 300, 300);
        } catch (Exception e) {
            throw new RuntimeException("Erro ao gerar o QR Code da Atividade", e);
        }
    }

    public void generateQrCodeActivityStream(Long id, java.io.OutputStream outputStream) {
        Activity activity = activityRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Atividade não encontrada"));

        String qrContent = frontendUrl + "/atividades/" + activity.getId() + "/registrar-presenca";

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
        List<Activity> activities = activityRepository.findAll();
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
        return activityRepository.findById(id).map(activityMapper::toDto);
    }

    @Transactional(readOnly = true)
    public byte[] exportActivityParticipantsPdf(Long activityId) {
        Activity activity = activityRepository.findById(activityId)
                .orElseThrow(() -> new RuntimeException("Atividade não encontrada"));
        List<ParticipantListPdfExporter.ParticipantRow> rows = activityRegistrationRepository
                .findByActivityIdOrderByTicket_Participant_NameAsc(activityId)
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
        activityRepository.deleteById(id);
    }

    @Transactional
    public ActivityResponseDTO updateActivity(Long id, ActivityRequestDTO dto) {
        return activityRepository.findById(id)
                .map(existingActivity -> {
                    activityMapper.updateEntityFromDto(dto, existingActivity);
                    Activity savedActivity = activityRepository.save(existingActivity);
                    return activityMapper.toDto(savedActivity);
                })
                .orElse(null);
    }

    public List<ActivityRegistrationResponseDTO> findAllRegistrations() {
        return activityRegistrationRepository.findAll().stream()
                .map(activityRegistrationMapper::toDto)
                .collect(Collectors.toList());
    }

    private ParticipantListPdfExporter.ParticipantRow toParticipantRow(ActivityRegistration registration) {
        Ticket ticket = registration.getTicket();
        User participant = ticket != null ? ticket.getParticipant() : null;
        return new ParticipantListPdfExporter.ParticipantRow(
                ParticipantListPdfExporter.value(ticket != null ? ticket.getTicketCode() : null),
                ParticipantListPdfExporter.value(participant != null ? participant.getName() : null),
                ParticipantListPdfExporter.value(participant != null ? participant.getCpf() : null),
                participant != null && participant.getIdade() != null ? participant.getIdade() + " anos" : "Não informado",
                ParticipantListPdfExporter.value(participant != null ? participant.getEmail() : null),
                ParticipantListPdfExporter.value(participant != null ? participant.getTelefone() : null),
                ParticipantListPdfExporter.value(participant != null ? participant.getContato() : null),
                ParticipantListPdfExporter.value(participant != null ? participant.getCidade() : null),
                ParticipantListPdfExporter.value(participant != null ? participant.getEscolaridade() : null),
                ParticipantListPdfExporter.value(participant != null ? participant.getCampus() : null),
                participant != null ? ParticipantListPdfExporter.yesNo(participant.isSigaa()) : "Não informado",
                ParticipantListPdfExporter.value(ticket != null && ticket.getTicketCategory() != null ? ticket.getTicketCategory().getName() : null),
                ParticipantListPdfExporter.value(ticket != null ? ticket.getStatus() : null),
                ticket != null && ticket.isWantsShirt() ? ParticipantListPdfExporter.value(ticket.getShirtSize()) : "Não",
                ParticipantListPdfExporter.value(ticket != null ? ticket.getDonationType() : null),
                ParticipantListPdfExporter.dateTime(registration.getRegisteredAt()),
                ParticipantListPdfExporter.dateTime(registration.getCheckedInAt()));
    }

    public List<ActivityRegistrationResponseDTO> findRegistrationsByParticipantId(Long participantId) {
        return activityRegistrationRepository.findByTicket_Participant_Id(participantId).stream()
                .map(activityRegistrationMapper::toDto)
                .collect(Collectors.toList());
    }

    public Optional<ActivityRegistrationResponseDTO> findRegistrationById(Long id) {
        return activityRegistrationRepository.findById(id).map(activityRegistrationMapper::toDto);
    }

    @Transactional
    public ActivityRegistrationResponseDTO saveRegistration(ActivityRegistrationRequestDTO dto) {
        ActivityRegistration registration = activityRegistrationMapper.toEntity(dto);
        ActivityRegistration savedRegistration = activityRegistrationRepository.save(registration);
        return activityRegistrationMapper.toDto(savedRegistration);
    }

    @Transactional
    public ActivityRegistrationResponseDTO updateRegistration(Long id, ActivityRegistrationRequestDTO dto) {
        return activityRegistrationRepository.findById(id)
                .map(existingRegistration -> {
                    activityRegistrationMapper.updateEntityFromDto(dto, existingRegistration);
                    ActivityRegistration savedRegistration = activityRegistrationRepository.save(existingRegistration);
                    return activityRegistrationMapper.toDto(savedRegistration);
                })
                .orElse(null);
    }

    @Transactional
    public void deleteRegistrationById(Long id) {
        activityRegistrationRepository.deleteById(id);
    }
}
