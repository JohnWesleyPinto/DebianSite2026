package sistema_checkin_debianday.sistema_checkin_debianday.activity;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import sistema_checkin_debianday.sistema_checkin_debianday.activity.dto.ActivityRegistrationRequestDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.activity.dto.ActivityRegistrationResponseDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.activity.dto.ActivityRequestDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.activity.dto.ActivityResponseDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.checkin.CheckInRecordService;
import sistema_checkin_debianday.sistema_checkin_debianday.checkin.dto.CheckInRecordResponseDTO;

import sistema_checkin_debianday.sistema_checkin_debianday.user.User;
import sistema_checkin_debianday.sistema_checkin_debianday.user.UserRole;

import java.util.List;

@RestController
@RequestMapping("/api/activities")
@RequiredArgsConstructor
public class ActivityController {

    private final ActivityService activityService;
    private final CheckInRecordService checkInRecordService;

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<ActivityResponseDTO>> getAllActivities(
            @RequestParam(required = false) String search,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(activityService.findAllActivities(search, isStaff(user)));
    }

    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ActivityResponseDTO> getActivityById(@PathVariable Long id, @AuthenticationPrincipal User user) {
        return activityService.findActivityById(id)
                .filter(activity -> isStaff(user) || activity.status() != ActivityStatus.BLOCKED)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{id}/qrcode")
    @PreAuthorize("@sec.isStaff()")
    public ResponseEntity<byte[]> getActivityQrCode(@PathVariable Long id) {
        byte[] qrBytes = activityService.generateQrCodeActivity(id);
        return ResponseEntity.ok()
                .contentType(org.springframework.http.MediaType.IMAGE_PNG)
                .body(qrBytes);
    }

    @PostMapping("/{id}/self-checkin")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> selfCheckIn(@PathVariable Long id, @AuthenticationPrincipal User user) {
        try {
            CheckInRecordResponseDTO result = checkInRecordService.processSelfActivityCheckIn(id, user);
            return ResponseEntity.status(HttpStatus.CREATED).body(result);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(java.util.Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/{id}/participants.pdf")
    @PreAuthorize("@sec.isStaff()")
    public ResponseEntity<byte[]> exportActivityParticipantsPdf(@PathVariable Long id) {
        byte[] pdfBytes = activityService.exportActivityParticipantsPdf(id);
        return ResponseEntity.ok()
                .header(org.springframework.http.HttpHeaders.CONTENT_DISPOSITION,
                        "inline; filename=\"activity-" + id + "-participants.pdf\"")
                .contentType(org.springframework.http.MediaType.APPLICATION_PDF)
                .body(pdfBytes);
    }

    @PostMapping
    @PreAuthorize("@sec.isStaff()")
    public ResponseEntity<ActivityResponseDTO> createActivity(@RequestBody ActivityRequestDTO dto) {
        ActivityResponseDTO savedDto = activityService.saveActivity(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedDto);
    }

    @PutMapping("/{id}")
    @PreAuthorize("@sec.isStaff()")
    public ResponseEntity<ActivityResponseDTO> updateActivity(@PathVariable Long id, @RequestBody ActivityRequestDTO dto) {
        ActivityResponseDTO updatedDto = activityService.updateActivity(id, dto);
        return updatedDto != null ? ResponseEntity.ok(updatedDto) : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("@sec.isAdmin()")
    public ResponseEntity<Void> deleteActivity(@PathVariable Long id) {
        if (activityService.findActivityById(id).isPresent()) {
            activityService.deleteActivityById(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }

    @GetMapping("/registrations")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<ActivityRegistrationResponseDTO>> getAllRegistrations() {
        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof User) {
            User user = (User) auth.getPrincipal();
            if (isStaff(user)) {
                return ResponseEntity.ok(activityService.findAllRegistrations());
            } else {
                return ResponseEntity.ok(activityService.findRegistrationsByParticipantId(user.getId()));
            }
        }
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
    }

    @GetMapping("/registrations/{id}")
    @PreAuthorize("@sec.canAccessActivityRegistration(#id)")
    public ResponseEntity<ActivityRegistrationResponseDTO> getRegistrationById(@PathVariable Long id) {
        return activityService.findRegistrationById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/registrations")
    @PreAuthorize("@sec.canCreateActivityRegistration(#dto)")
    public ResponseEntity<ActivityRegistrationResponseDTO> createRegistration(@RequestBody ActivityRegistrationRequestDTO dto) {
        ActivityRegistrationResponseDTO savedDto = activityService.saveRegistration(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedDto);
    }

    @PutMapping("/registrations/{id}")
    @PreAuthorize("@sec.isStaff()")
    public ResponseEntity<ActivityRegistrationResponseDTO> updateRegistration(@PathVariable Long id, @RequestBody ActivityRegistrationRequestDTO dto) {
        ActivityRegistrationResponseDTO updatedDto = activityService.updateRegistration(id, dto);
        return updatedDto != null ? ResponseEntity.ok(updatedDto) : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/registrations/{id}")
    @PreAuthorize("@sec.canAccessActivityRegistration(#id)")
    public ResponseEntity<Void> deleteRegistration(@PathVariable Long id) {
        if (activityService.findRegistrationById(id).isPresent()) {
            activityService.deleteRegistrationById(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }

    private boolean isStaff(User user) {
        if (user == null) {
            return false;
        }
        UserRole role = user.getRole();
        return role == UserRole.ADMIN || role == UserRole.ORGANIZER || role == UserRole.SUPPORT || role == UserRole.CREDENCIADOR;
    }
}
