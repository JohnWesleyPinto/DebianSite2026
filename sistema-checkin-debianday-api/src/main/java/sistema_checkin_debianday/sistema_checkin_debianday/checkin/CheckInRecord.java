package sistema_checkin_debianday.sistema_checkin_debianday.checkin;

import jakarta.persistence.*;
import lombok.*;
import sistema_checkin_debianday.sistema_checkin_debianday.activity.Activity;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.Ticket;
import sistema_checkin_debianday.sistema_checkin_debianday.user.User;

import java.time.LocalDateTime;

@Entity
@Table(name = "check_in_records")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CheckInRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ticket_id")
    private Ticket ticket;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "scanned_by_user_id")
    private User scannedByUser;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "activity_id")
    private Activity activity;

    @Column(nullable = false)
    private LocalDateTime timestamp;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private CheckInType type;

    @Column(nullable = false)
    private Boolean success;

    @Column(name = "failure_reason", length = 100)
    private String failureReason;
}
