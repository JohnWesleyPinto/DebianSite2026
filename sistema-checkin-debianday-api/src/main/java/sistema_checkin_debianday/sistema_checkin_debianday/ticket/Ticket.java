package sistema_checkin_debianday.sistema_checkin_debianday.ticket;

import jakarta.persistence.*;
import lombok.*;
import sistema_checkin_debianday.sistema_checkin_debianday.user.User;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "tickets")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Ticket {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "ticket_code", nullable = false, unique = true, length = 36)
    private String ticketCode;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ticket_category_id", nullable = false)
    private TicketCategory ticketCategory;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "participant_id", nullable = false)
    private User participant;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private TicketStatus status;

    @Column(name = "qr_code_payload", columnDefinition = "TEXT")
    private String qrCodePayload;

    @Column(name = "purchased_at", nullable = false)
    private LocalDateTime purchasedAt;

    @Column(name = "checked_in_at")
    private LocalDateTime checkedInAt;

    @Column(name = "checked_out_at")
    private LocalDateTime checkedOutAt;

    // TODO:: adicionar HMAC-SHA256 para gerar o hash do ticket permitindo verificar
    // o codigo de ticket sem necessidade de consultar o banco de dados

    @PrePersist
    public void generateCode() {
        if (this.ticketCode == null) {
            this.ticketCode = UUID.randomUUID().toString();
        }
    }
}
