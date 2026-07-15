package sistema_checkin_debianday.sistema_checkin_debianday.ticket;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import sistema_checkin_debianday.sistema_checkin_debianday.core.export.ParticipantListPdfExporter;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.dto.TicketCategoryRequestDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.dto.TicketCategoryResponseDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.dto.TicketRequestDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.dto.TicketResponseDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.mapper.TicketCategoryMapper;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.mapper.TicketMapper;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;
import java.time.LocalDateTime;
import sistema_checkin_debianday.sistema_checkin_debianday.core.qrcode.QRCodeService;
import sistema_checkin_debianday.sistema_checkin_debianday.event.Event;
import sistema_checkin_debianday.sistema_checkin_debianday.event.EventRepository;
import sistema_checkin_debianday.sistema_checkin_debianday.user.User;
import sistema_checkin_debianday.sistema_checkin_debianday.user.UserRepository;

@Service
@RequiredArgsConstructor
public class TicketService {

    private final TicketRepository ticketRepository;
    private final TicketCategoryRepository ticketCategoryRepository;
    private final EventRepository eventRepository;
    private final TicketMapper ticketMapper;
    private final TicketCategoryMapper ticketCategoryMapper;
    private final PdfGenerator pdfGenerator;
    private final ParticipantListPdfExporter participantListPdfExporter;
    private final QRCodeService qrCodeService;
    private final UserRepository userRepository;

    @Value("${app.frontend-url}")
    private String frontendUrl;

    public List<TicketResponseDTO> findAllTickets() {
        return findAllTickets(null);
    }

    public List<TicketResponseDTO> findAllTickets(String search) {
        List<Ticket> tickets = ticketRepository.findByDeletedAtIsNull();
        if (search != null && !search.isBlank()) {
            String cleanSearch = search.toLowerCase().trim();
            tickets = tickets.stream()
                    .filter(t -> t.getTicketCode().toLowerCase().contains(cleanSearch)
                            || t.getParticipant().getName().toLowerCase().contains(cleanSearch)
                            || t.getParticipant().getEmail().toLowerCase().contains(cleanSearch)
                            || (t.getParticipant().getCpf() != null && t.getParticipant().getCpf().contains(cleanSearch)))
                    .collect(Collectors.toList());
        }
        return tickets.stream()
                .map(ticketMapper::toDto)
                .collect(Collectors.toList());
    }

    public List<TicketResponseDTO> findTicketsByParticipantId(Long participantId) {
        return ticketRepository.findByParticipantIdAndDeletedAtIsNull(participantId).stream()
                .map(ticketMapper::toDto)
                .collect(Collectors.toList());
    }

    public Optional<TicketResponseDTO> findTicketById(Long id) {
        return ticketRepository.findByIdAndDeletedAtIsNull(id).map(ticketMapper::toDto);
    }

    @Transactional(readOnly = true)
    public byte[] exportEventParticipantsPdf(Long eventId) {
        Event event = eventRepository.findByIdAndDeletedAtIsNull(eventId)
                .orElseThrow(() -> new RuntimeException("Evento não encontrado"));
        List<ParticipantListPdfExporter.ParticipantRow> rows = ticketRepository
                .findByTicketCategory_Event_IdAndDeletedAtIsNullOrderByParticipant_NameAsc(eventId)
                .stream()
                .map(this::toParticipantRow)
                .collect(Collectors.toList());

        return participantListPdfExporter.export(
                "Lista de inscritos do evento",
                event.getTitle() + " - " + event.getLocation(),
                rows);
    }

    @Transactional
    public TicketResponseDTO saveTicket(TicketRequestDTO dto) {
        Ticket ticket = ticketMapper.toEntity(dto);

        Ticket savedTicket = ticketRepository.save(ticket);
        String qrCodeText = frontendUrl + "/confirmar/presenca/entrada/" + savedTicket.getId();
        savedTicket.setQrCodePayload(qrCodeText);
        ticketRepository.save(savedTicket);

        return ticketMapper.toDto(savedTicket);
    }

    @Transactional
    public void deleteTicketById(Long id) {
        ticketRepository.findByIdAndDeletedAtIsNull(id).ifPresent(ticket -> {
            TicketCategory category = ticket.getTicketCategory();
            if (category != null && category.getSoldQuantity() > 0) {
                category.setSoldQuantity(category.getSoldQuantity() - 1);
                ticketCategoryRepository.save(category);
            }
            ticket.setDeletedAt(LocalDateTime.now());
            ticketRepository.save(ticket);
        });
    }

    @Transactional
    public TicketResponseDTO updateTicket(Long id, TicketRequestDTO dto) {
        return ticketRepository.findByIdAndDeletedAtIsNull(id)
                .map(existingTicket -> {
                    ticketMapper.updateEntityFromDto(dto, existingTicket);
                    Ticket savedTicket = ticketRepository.save(existingTicket);
                    return ticketMapper.toDto(savedTicket);
                })
                .orElse(null);
    }

    public List<TicketCategoryResponseDTO> findAllCategories() {
        return findAllCategories(null);
    }

    public List<TicketCategoryResponseDTO> findAllCategories(String search) {
        List<TicketCategory> categories = ticketCategoryRepository.findByDeletedAtIsNull();
        if (search != null && !search.isBlank()) {
            String cleanSearch = search.toLowerCase().trim();
            categories = categories.stream()
                    .filter(c -> c.getName().toLowerCase().contains(cleanSearch)
                            || c.getEvent().getTitle().toLowerCase().contains(cleanSearch))
                    .collect(Collectors.toList());
        }
        return categories.stream()
                .map(ticketCategoryMapper::toDto)
                .collect(Collectors.toList());
    }

    public Optional<TicketCategoryResponseDTO> findCategoryById(Long id) {
        return ticketCategoryRepository.findById(id)
                .filter(c -> c.getDeletedAt() == null)
                .map(ticketCategoryMapper::toDto);
    }

    @Transactional
    public TicketCategoryResponseDTO saveCategory(TicketCategoryRequestDTO dto) {
        TicketCategory category = ticketCategoryMapper.toEntity(dto);
        TicketCategory savedCategory = ticketCategoryRepository.save(category);
        return ticketCategoryMapper.toDto(savedCategory);
    }

    @Transactional
    public void deleteCategoryById(Long id) {
        ticketCategoryRepository.findById(id)
                .filter(c -> c.getDeletedAt() == null)
                .ifPresent(category -> {
                    category.setDeletedAt(LocalDateTime.now());
                    ticketCategoryRepository.save(category);
                });
    }

    @Transactional
    public TicketCategoryResponseDTO updateCategory(Long id, TicketCategoryRequestDTO dto) {
        return ticketCategoryRepository.findById(id)
                .filter(c -> c.getDeletedAt() == null)
                .map(existingCategory -> {
                    ticketCategoryMapper.updateEntityFromDto(dto, existingCategory);
                    TicketCategory savedCategory = ticketCategoryRepository.save(existingCategory);
                    return ticketCategoryMapper.toDto(savedCategory);
                })
                .orElse(null);
    }

    @Transactional
    public byte[] downloadTicketPdf(Long id) {
        Ticket ticket = ticketRepository.findByIdAndDeletedAtIsNull(id)
                .orElseThrow(() -> new RuntimeException("Ticket não encontrado"));

        ticket.setStatus(TicketStatus.ISSUED);
        ticketRepository.save(ticket);

        return pdfGenerator.generateTicketPdf(ticket);
    }

    @Transactional
    public void downloadTicketPdfStream(Long id, java.io.OutputStream outputStream) {
        Ticket ticket = ticketRepository.findByIdAndDeletedAtIsNull(id)
                .orElseThrow(() -> new RuntimeException("Ticket não encontrado"));

        ticket.setStatus(TicketStatus.ISSUED);
        ticketRepository.save(ticket);

        pdfGenerator.generateTicketPdfStream(ticket, outputStream);
    }

    public byte[] generateQrCodeTicket(Long id) {
        Ticket ticket = ticketRepository.findByIdAndDeletedAtIsNull(id)
                .orElseThrow(() -> new RuntimeException("Ticket não encontrado"));

        String qrContent = ticket.getQrCodePayload() != null ? ticket.getQrCodePayload() : ticket.getTicketCode();

        try {
            return qrCodeService.generateQRCode(qrContent != null ? qrContent : "N/A", 300, 300);
        } catch (Exception e) {
            throw new RuntimeException("Erro ao gerar o QR Code do Ticket", e);
        }
    }

    public void generateQrCodeTicketStream(Long id, java.io.OutputStream outputStream) {
        Ticket ticket = ticketRepository.findByIdAndDeletedAtIsNull(id)
                .orElseThrow(() -> new RuntimeException("Ticket não encontrado"));

        String qrContent = ticket.getQrCodePayload() != null ? ticket.getQrCodePayload() : ticket.getTicketCode();

        try {
            qrCodeService.generateQRCodeStream(qrContent != null ? qrContent : "N/A", 300, 300, outputStream);
        } catch (Exception e) {
            throw new RuntimeException("Erro ao gerar o QR Code do Ticket", e);
        }
    }

    private ParticipantListPdfExporter.ParticipantRow toParticipantRow(Ticket ticket) {
        User participant = ticket.getParticipant();
        return new ParticipantListPdfExporter.ParticipantRow(
                ParticipantListPdfExporter.value(ticket.getTicketCode()),
                ParticipantListPdfExporter.value(participant != null ? participant.getName() : null),
                ParticipantListPdfExporter.value(participant != null ? participant.getCpf() : null),
                participant != null ? ParticipantListPdfExporter.yesNo(participant.isSigaa()) : "Não informado",
                ParticipantListPdfExporter.value(ticket.getTicketCategory() != null ? ticket.getTicketCategory().getName() : null),
                ParticipantListPdfExporter.value(ticket.getStatus()),
                ticket.isWantsShirt() ? ParticipantListPdfExporter.value(ticket.getShirtSize()) : "Não",
                ParticipantListPdfExporter.value(ticket.getDonationType()));
    }

    @Transactional
    public TicketResponseDTO registerUserToEvent(Long eventId, User user) {
        return registerUserToEvent(eventId, user, null, null, null, null, null);
    }

    @Transactional
    public TicketResponseDTO registerUserToEvent(Long eventId, User user, String donationType) {
        return registerUserToEvent(eventId, user, donationType, null, null, null, null);
    }

    @Transactional
    public TicketResponseDTO registerUserToEvent(
            Long eventId,
            User user,
            String donationType,
            String emergencyPhone,
            String professionalStatus,
            String company,
            Boolean sigaa) {
        // 1. Verify if event exists
        Event event = eventRepository.findByIdAndDeletedAtIsNull(eventId)
                .orElseThrow(() -> new RuntimeException("Evento não encontrado"));

        // 2. Check if user is already registered for this event
        boolean alreadyRegistered = ticketRepository.existsByParticipantIdAndTicketCategory_Event_IdAndDeletedAtIsNull(user.getId(), eventId);
        if (alreadyRegistered) {
            throw new RuntimeException("Usuário já está inscrito neste evento");
        }

        // Update user profile fields if provided
        boolean userUpdated = false;
        if (emergencyPhone != null && !emergencyPhone.isBlank()) {
            user.setEmergencyPhone(emergencyPhone);
            userUpdated = true;
        }
        if (professionalStatus != null && !professionalStatus.isBlank()) {
            user.setProfessionalStatus(professionalStatus);
            userUpdated = true;
        }
        if (company != null && !company.isBlank()) {
            user.setCompany(company);
            userUpdated = true;
        }
        if (sigaa != null) {
            user.setSigaa(sigaa);
            userUpdated = true;
        }
        if (userUpdated) {
            userRepository.save(user);
        }

        // 3. Find ticket categories for the event
        List<TicketCategory> categories = ticketCategoryRepository.findByEventIdAndDeletedAtIsNull(eventId);
        if (categories.isEmpty()) {
            throw new RuntimeException("Nenhuma categoria de ingresso disponível para este evento");
        }

        // 4. Select the best category with remaining capacity
        // Prioritize a category named standard/padrão/gratuito/free/geral with capacity
        TicketCategory selectedCategory = categories.stream()
                .filter(c -> c.getSoldQuantity() < c.getMaxCapacity())
                .filter(c -> {
                    String name = c.getName().toLowerCase();
                    return name.contains("padrão") || name.contains("padrao") ||
                           name.contains("standard") || name.contains("gratuito") ||
                           name.contains("free") || name.contains("geral");
                })
                .findFirst()
                .orElseGet(() -> categories.stream()
                        .filter(c -> c.getSoldQuantity() < c.getMaxCapacity())
                        .findFirst()
                        .orElseThrow(() -> new RuntimeException("Inscrições esgotadas para este evento")));

        // 5. Increment sold quantity
        selectedCategory.setSoldQuantity(selectedCategory.getSoldQuantity() + 1);
        ticketCategoryRepository.save(selectedCategory);

        // 6. Create the ticket
        Ticket ticket = Ticket.builder()
                .ticketCategory(selectedCategory)
                .participant(user)
                .status(TicketStatus.ISSUED)
                .purchasedAt(LocalDateTime.now())
                .donationType(donationType)
                .build();

        Ticket savedTicket = ticketRepository.save(ticket);
        
        // Generate QR code payload
        String qrCodeText = frontendUrl + "/confirmar/presenca/entrada/" + savedTicket.getId();
        savedTicket.setQrCodePayload(qrCodeText);
        ticketRepository.save(savedTicket);

        return ticketMapper.toDto(savedTicket);
    }

    @Transactional
    public TicketResponseDTO orderShirt(Long id, String shirtSize, org.springframework.web.multipart.MultipartFile receipt) {
        Ticket ticket = ticketRepository.findByIdAndDeletedAtIsNull(id)
                .orElseThrow(() -> new RuntimeException("Ticket não encontrado"));

        String filename = "ticket-" + id + "-receipt";
        String originalFilename = receipt.getOriginalFilename();
        if (originalFilename != null && originalFilename.contains(".")) {
            filename += originalFilename.substring(originalFilename.lastIndexOf("."));
        } else {
            filename += ".png";
        }

        try {
            java.nio.file.Path uploadDir = java.nio.file.Paths.get("uploads");
            if (!java.nio.file.Files.exists(uploadDir)) {
                java.nio.file.Files.createDirectories(uploadDir);
            }
            java.nio.file.Path filePath = uploadDir.resolve(filename);
            java.nio.file.Files.copy(receipt.getInputStream(), filePath, java.nio.file.StandardCopyOption.REPLACE_EXISTING);
            
            ticket.setWantsShirt(true);
            ticket.setShirtSize(shirtSize);
            ticket.setShirtReceiptUrl("/uploads/" + filename);
            Ticket saved = ticketRepository.save(ticket);
            return ticketMapper.toDto(saved);
        } catch (Exception e) {
            throw new RuntimeException("Erro ao salvar comprovante de pagamento: " + e.getMessage(), e);
        }
    }

    public java.util.Optional<byte[]> getShirtReceipt(Long id) {
        Ticket ticket = ticketRepository.findByIdAndDeletedAtIsNull(id).orElse(null);
        if (ticket == null || ticket.getShirtReceiptUrl() == null) {
            return java.util.Optional.empty();
        }
        try {
            String url = ticket.getShirtReceiptUrl();
            String filename = url.substring(url.lastIndexOf("/") + 1);
            java.nio.file.Path filePath = java.nio.file.Paths.get("uploads").resolve(filename);
            if (java.nio.file.Files.exists(filePath)) {
                return java.util.Optional.of(java.nio.file.Files.readAllBytes(filePath));
            }
        } catch (Exception e) {
            // Log or ignore
        }
        return java.util.Optional.empty();
    }
}
