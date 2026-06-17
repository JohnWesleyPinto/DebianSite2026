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

    @Value("${app.frontend-url}")
    private String frontendUrl;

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
