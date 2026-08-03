
package sistema_checkin_debianday.sistema_checkin_debianday.ticket;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.dto.TicketCategoryRequestDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.dto.TicketCategoryResponseDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.dto.TicketRequestDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.dto.TicketResponseDTO;

import sistema_checkin_debianday.sistema_checkin_debianday.user.User;
import sistema_checkin_debianday.sistema_checkin_debianday.user.UserRole;

import java.util.List;

@RestController
@RequestMapping("/api/tickets")
@RequiredArgsConstructor
public class TicketController {

    private final TicketService ticketService;

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<TicketResponseDTO>> getAllTickets(@RequestParam(required = false) String search) {
        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder
                .getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof User) {
            User user = (User) auth.getPrincipal();
            UserRole role = user.getRole();
            boolean isStaff = role == UserRole.ADMIN || role == UserRole.ORGANIZER || role == UserRole.SUPPORT
                    || role == UserRole.CREDENCIADOR;
            if (isStaff) {
                return ResponseEntity.ok(ticketService.findAllTickets(search));
            } else {
                return ResponseEntity.ok(ticketService.findTicketsByParticipantId(user.getId()));
            }
        }
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
    }

    @GetMapping("/{id}")
    @PreAuthorize("@sec.canAccessTicket(#id)")
    public ResponseEntity<TicketResponseDTO> getTicketById(@PathVariable Long id) {
        return ticketService.findTicketById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("@sec.isStaff()")
    public ResponseEntity<TicketResponseDTO> createTicket(@RequestBody TicketRequestDTO dto) {
        TicketResponseDTO savedDto = ticketService.saveTicket(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedDto);
    }

    @PutMapping("/{id}")
    @PreAuthorize("@sec.isStaff()")
    public ResponseEntity<TicketResponseDTO> updateTicket(@PathVariable Long id, @RequestBody TicketRequestDTO dto) {
        TicketResponseDTO updatedDto = ticketService.updateTicket(id, dto);
        return updatedDto != null ? ResponseEntity.ok(updatedDto) : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("@sec.isAdmin()")
    public ResponseEntity<Void> deleteTicket(@PathVariable Long id) {
        if (ticketService.findTicketById(id).isPresent()) {
            ticketService.deleteTicketById(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}/unsubscribe")
    @PreAuthorize("@sec.canAccessTicket(#id)")
    public ResponseEntity<Void> unsubscribeFromEvent(@PathVariable Long id) {
        if (ticketService.findTicketById(id).isPresent()) {
            ticketService.unsubscribeFromEvent(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }

    @GetMapping("/categories")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<TicketCategoryResponseDTO>> getAllCategories(
            @RequestParam(required = false) String search) {
        return ResponseEntity.ok(ticketService.findAllCategories(search));
    }

    @PostMapping("/categories")
    @PreAuthorize("@sec.isStaff()")
    public ResponseEntity<TicketCategoryResponseDTO> createCategory(@RequestBody TicketCategoryRequestDTO dto) {
        TicketCategoryResponseDTO savedDto = ticketService.saveCategory(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedDto);
    }

    @PutMapping("/categories/{id}")
    @PreAuthorize("@sec.isStaff()")
    public ResponseEntity<TicketCategoryResponseDTO> updateCategory(@PathVariable Long id,
            @RequestBody TicketCategoryRequestDTO dto) {
        TicketCategoryResponseDTO updatedDto = ticketService.updateCategory(id, dto);
        return updatedDto != null ? ResponseEntity.ok(updatedDto) : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/categories/{id}")
    @PreAuthorize("@sec.isAdmin()")
    public ResponseEntity<Void> deleteCategory(@PathVariable Long id) {
        if (ticketService.findCategoryById(id).isPresent()) {
            ticketService.deleteCategoryById(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }

    @GetMapping("/{id}/pdf")
    @PreAuthorize("@sec.canAccessTicket(#id)")
    public ResponseEntity<byte[]> downloadTicketPdf(@PathVariable Long id) {
        byte[] pdfBytes = ticketService.downloadTicketPdf(id);
        return ResponseEntity.ok()
                .header(org.springframework.http.HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"ticket-" + id + ".pdf\"")
                .contentType(org.springframework.http.MediaType.APPLICATION_PDF)
                .body(pdfBytes);
    }

    @GetMapping("/{id}/qrcode")
    @PreAuthorize("@sec.canAccessTicket(#id)")
    public ResponseEntity<byte[]> downloadTicketQrCode(@PathVariable Long id) {
        byte[] qrBytes = ticketService.generateQrCodeTicket(id);
        return ResponseEntity.ok()
                .contentType(org.springframework.http.MediaType.IMAGE_PNG)
                .body(qrBytes);
    }

    @PostMapping(value = "/{id}/shirt", consumes = org.springframework.http.MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("@sec.canAccessTicket(#id)")
    public ResponseEntity<TicketResponseDTO> orderShirt(
            @PathVariable Long id,
            @RequestParam("shirtSize") String shirtSize,
            @RequestParam("shirtColor") String shirtColor) {
        TicketResponseDTO updated = ticketService.orderShirt(id, shirtSize, shirtColor);
        return ResponseEntity.ok(updated);
    }

    @GetMapping("/{id}/receipt")
    @PreAuthorize("@sec.canAccessTicket(#id)")
    public ResponseEntity<byte[]> getTicketReceipt(@PathVariable Long id) {
        return ticketService.getShirtReceipt(id)
                .map(bytes -> {
                    String filename = ticketService.findTicketById(id)
                            .map(ticket -> ticket.shirtReceiptUrl())
                            .orElse("");
                    org.springframework.http.MediaType mediaType = org.springframework.http.MediaType.APPLICATION_OCTET_STREAM;
                    if (filename.toLowerCase().endsWith(".pdf")) {
                        mediaType = org.springframework.http.MediaType.APPLICATION_PDF;
                    } else if (filename.toLowerCase().endsWith(".jpg") || filename.toLowerCase().endsWith(".jpeg")) {
                        mediaType = org.springframework.http.MediaType.IMAGE_JPEG;
                    } else if (filename.toLowerCase().endsWith(".png")) {
                        mediaType = org.springframework.http.MediaType.IMAGE_PNG;
                    }
                    return ResponseEntity.ok()
                            .contentType(mediaType)
                            .body(bytes);
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
