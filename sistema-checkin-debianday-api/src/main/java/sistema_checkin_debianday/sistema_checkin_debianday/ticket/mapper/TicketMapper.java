package sistema_checkin_debianday.sistema_checkin_debianday.ticket.mapper;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.Ticket;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.TicketCategory;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.TicketCategoryRepository;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.dto.TicketRequestDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.dto.TicketResponseDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.user.User;
import sistema_checkin_debianday.sistema_checkin_debianday.user.UserRepository;
import sistema_checkin_debianday.sistema_checkin_debianday.user.mapper.UserMapper;

@Component
@RequiredArgsConstructor
public class TicketMapper {

    private final TicketCategoryRepository ticketCategoryRepository;
    private final UserRepository userRepository;
    private final TicketCategoryMapper ticketCategoryMapper;
    private final UserMapper userMapper;

    public Ticket toEntity(TicketRequestDTO dto) {
        if (dto == null) {
            return null;
        }

        TicketCategory category = null;
        if (dto.ticketCategoryId() != null) {
            category = ticketCategoryRepository.findById(dto.ticketCategoryId())
                    .filter(c -> c.getDeletedAt() == null)
                    .orElseThrow(() -> new IllegalArgumentException("Ticket Category not found"));
        }

        User participant = null;
        if (dto.participantId() != null) {
            participant = userRepository.findById(dto.participantId())
                    .orElseThrow(() -> new IllegalArgumentException("Participant not found"));
        }

        return Ticket.builder()
                .ticketCategory(category)
                .participant(participant)
                .status(dto.status())
                .qrCodePayload(dto.qrCodePayload())
                .purchasedAt(dto.purchasedAt())
                .wantsShirt(dto.wantsShirt() != null ? dto.wantsShirt() : false)
                .shirtSize(dto.shirtSize())
                .shirtColor(dto.shirtColor())
                .shirtReceiptUrl(dto.shirtReceiptUrl())
                .build();
    }

    public TicketResponseDTO toDto(Ticket entity) {
        if (entity == null) {
            return null;
        }

        return new TicketResponseDTO(
                entity.getId(),
                entity.getTicketCode(),
                ticketCategoryMapper.toDto(entity.getTicketCategory()),
                userMapper.toDto(entity.getParticipant()),
                entity.getStatus(),
                entity.getQrCodePayload(),
                entity.getPurchasedAt(),
                entity.getCheckedInAt(),
                entity.getCheckedOutAt(),
                entity.isWantsShirt(),
                entity.getShirtSize(),
                entity.getShirtColor(),
                entity.getShirtReceiptUrl(),
                entity.getDonationType()
        );
    }

    public Ticket updateEntityFromDto(TicketRequestDTO dto, Ticket entity) {
        if (dto == null || entity == null) {
            return entity;
        }
        if (dto.ticketCategoryId() != null) {
            TicketCategory category = ticketCategoryRepository.findById(dto.ticketCategoryId())
                    .filter(c -> c.getDeletedAt() == null)
                    .orElseThrow(() -> new IllegalArgumentException("Ticket Category not found"));
            entity.setTicketCategory(category);
        }
        if (dto.participantId() != null) {
            User participant = userRepository.findById(dto.participantId())
                    .orElseThrow(() -> new IllegalArgumentException("Participant not found"));
            entity.setParticipant(participant);
        }
        if (dto.status() != null) {
            entity.setStatus(dto.status());
        }
        if (dto.qrCodePayload() != null) {
            entity.setQrCodePayload(dto.qrCodePayload());
        }
        if (dto.purchasedAt() != null) {
            entity.setPurchasedAt(dto.purchasedAt());
        }
        if (dto.wantsShirt() != null) {
            entity.setWantsShirt(dto.wantsShirt());
        }
        if (dto.shirtSize() != null) {
            entity.setShirtSize(dto.shirtSize());
        }
        if (dto.shirtColor() != null) {
            entity.setShirtColor(dto.shirtColor());
        }
        if (dto.shirtReceiptUrl() != null) {
            entity.setShirtReceiptUrl(dto.shirtReceiptUrl());
        }
        return entity;
    }
}
