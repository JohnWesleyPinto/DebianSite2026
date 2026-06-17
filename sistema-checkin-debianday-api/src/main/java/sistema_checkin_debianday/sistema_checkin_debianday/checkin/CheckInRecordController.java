package sistema_checkin_debianday.sistema_checkin_debianday.checkin;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import sistema_checkin_debianday.sistema_checkin_debianday.checkin.dto.CheckInRecordRequestDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.checkin.dto.CheckInRecordResponseDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.checkin.dto.CheckInScanRequestDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.user.User;

import java.util.List;

@RestController
@RequestMapping("/api/checkins")
@RequiredArgsConstructor
public class CheckInRecordController {

    private final CheckInRecordService checkInRecordService;

    @GetMapping
    @PreAuthorize("@sec.isStaff()")
    public ResponseEntity<List<CheckInRecordResponseDTO>> getAllCheckInRecords() {
        return ResponseEntity.ok(checkInRecordService.findAll());
    }

    @GetMapping("/{id}")
    @PreAuthorize("@sec.isStaff()")
    public ResponseEntity<CheckInRecordResponseDTO> getCheckInRecordById(@PathVariable Long id) {
        return checkInRecordService.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("@sec.isStaff()")
    public ResponseEntity<CheckInRecordResponseDTO> createCheckInRecord(
            @RequestBody CheckInRecordRequestDTO dto,
            @AuthenticationPrincipal User user) {
        CheckInRecordResponseDTO savedDto = checkInRecordService.save(dto, user);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedDto);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("@sec.isAdmin()")
    public ResponseEntity<Void> deleteCheckInRecord(@PathVariable Long id) {
        if (checkInRecordService.findById(id).isPresent()) {
            checkInRecordService.deleteById(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }

    @PostMapping("/scan")
    @PreAuthorize("@sec.isStaff()")
    public ResponseEntity<?> scanCheckIn(
            @RequestBody CheckInScanRequestDTO dto,
            @AuthenticationPrincipal User user) {
        try {
            CheckInRecordResponseDTO savedDto = checkInRecordService.processScan(dto, user);
            return ResponseEntity.status(HttpStatus.CREATED).body(savedDto);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(java.util.Map.of("error", e.getMessage()));
        }
    }
}
