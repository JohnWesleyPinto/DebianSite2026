package sistema_checkin_debianday.sistema_checkin_debianday.ticket;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.SQLRestriction;
import org.hibernate.annotations.UpdateTimestamp;
import sistema_checkin_debianday.sistema_checkin_debianday.user.User;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "tickets")
@SQLDelete(sql = "UPDATE tickets SET deleted_at = CURRENT_TIMESTAMP WHERE id = ?")
@SQLRestriction("deleted_at IS NULL")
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

    @Column(name = "wants_shirt", nullable = false, columnDefinition = "boolean default false")
    @Builder.Default
    private boolean wantsShirt = false;

    @Column(name = "shirt_size", length = 30)
    private String shirtSize;

    @Column(name = "shirt_color", length = 100)
    private String shirtColor;

    @Column(name = "shirt_receipt_url", length = 255)
    private String shirtReceiptUrl;

    /**
     * Tipo de doação registrada no check-in: "FOOD" (2kg alimento) ou "PIX".
     * Null indica que a doação ainda não foi registrada.
     */
    @Column(name = "donation_type", length = 25)
    private String donationType;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Column(name = "deleted_at")
    private LocalDateTime deletedAt;

    // TODO:: adicionar HMAC-SHA256 para gerar o hash do ticket permitindo verificar
    // o codigo de ticket sem necessidade de consultar o banco de dados

    @PrePersist
    public void generateCode() {
        if (this.ticketCode == null) {
            this.ticketCode = UUID.randomUUID().toString();
        }
    }
}
