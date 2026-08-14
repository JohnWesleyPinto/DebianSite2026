package sistema_checkin_debianday.sistema_checkin_debianday.event;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import sistema_checkin_debianday.sistema_checkin_debianday.event.dto.EventRequestDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.event.dto.EventResponseDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.TicketService;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.dto.TicketResponseDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.user.User;
import sistema_checkin_debianday.sistema_checkin_debianday.checkin.CheckInRecordService;
import sistema_checkin_debianday.sistema_checkin_debianday.checkin.dto.CheckInRecordResponseDTO;

import java.util.List;

@RestController
@RequestMapping("/api/events")
@RequiredArgsConstructor
public class EventController {

    private final EventService eventService;
    private final TicketService ticketService;
    private final CheckInRecordService checkInRecordService;

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<EventResponseDTO>> getAllEvents(@RequestParam(required = false) String search) {
        return ResponseEntity.ok(eventService.findAll(search));
    }

    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<EventResponseDTO> getEventById(@PathVariable Long id) {
        return eventService.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{id}/qrcode")
    @PreAuthorize("@sec.isStaff()")
    public ResponseEntity<byte[]> getSelfCheckInQrCode(@PathVariable Long id) {
        return ResponseEntity.ok()
                .header(org.springframework.http.HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"event-" + id + "-auto-checkin.png\"")
                .contentType(org.springframework.http.MediaType.IMAGE_PNG)
                .body(eventService.generateSelfCheckInQrCode(id));
    }

    @PostMapping("/{id}/self-checkin")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> selfCheckIn(@PathVariable Long id, @AuthenticationPrincipal User user) {
        try {
            CheckInRecordResponseDTO result = checkInRecordService.processSelfCheckIn(id, user);
            return ResponseEntity.status(HttpStatus.CREATED).body(result);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(java.util.Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/{id}/participants.pdf")
    @PreAuthorize("@sec.isStaff()")
    public ResponseEntity<byte[]> exportEventParticipantsPdf(@PathVariable Long id) {
        byte[] pdfBytes = ticketService.exportEventParticipantsPdf(id);
        return ResponseEntity.ok()
                .header(org.springframework.http.HttpHeaders.CONTENT_DISPOSITION,
                        "inline; filename=\"event-" + id + "-participants.pdf\"")
                .contentType(org.springframework.http.MediaType.APPLICATION_PDF)
                .body(pdfBytes);
    }

    @PostMapping
    @PreAuthorize("@sec.isStaff()")
    public ResponseEntity<EventResponseDTO> createEvent(@RequestBody EventRequestDTO dto) {
        EventResponseDTO savedDto = eventService.save(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedDto);
    }

    @PutMapping("/{id}")
    @PreAuthorize("@sec.isStaff()")
    public ResponseEntity<EventResponseDTO> updateEvent(@PathVariable Long id, @RequestBody EventRequestDTO dto) {
        EventResponseDTO updatedDto = eventService.update(id, dto);
        return updatedDto != null ? ResponseEntity.ok(updatedDto) : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("@sec.isAdmin()")
    public ResponseEntity<Void> deleteEvent(@PathVariable Long id) {
        if (eventService.findById(id).isPresent()) {
            eventService.deleteById(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }

    @PostMapping("/{id}/register")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> registerToEvent(
            @PathVariable Long id,
            @RequestParam(required = false) String donationType,
            @RequestParam(required = false) String emergencyPhone,
            @RequestParam(required = false) String professionalStatus,
            @RequestParam(required = false) String company,
            @RequestParam(required = false) Boolean sigaa,
            @AuthenticationPrincipal User user) {
        try {
            TicketResponseDTO ticketDto = ticketService.registerUserToEvent(id, user, donationType, emergencyPhone, professionalStatus, company, sigaa);
            return ResponseEntity.status(HttpStatus.CREATED).body(ticketDto);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(java.util.Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/{id}/register")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> registerToEventViaLink(
            @PathVariable Long id,
            @RequestParam(required = false) String donationType,
            @RequestParam(required = false) String emergencyPhone,
            @RequestParam(required = false) String professionalStatus,
            @RequestParam(required = false) String company,
            @RequestParam(required = false) Boolean sigaa,
            @AuthenticationPrincipal User user) {
        try {
            TicketResponseDTO ticketDto = ticketService.registerUserToEvent(id, user, donationType, emergencyPhone, professionalStatus, company, sigaa);
            return ResponseEntity.ok(ticketDto);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(java.util.Map.of("error", e.getMessage()));
        }
    }
}
