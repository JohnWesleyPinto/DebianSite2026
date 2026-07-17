package sistema_checkin_debianday.sistema_checkin_debianday.ticket;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TicketRepository extends JpaRepository<Ticket, Long> {
    Optional<Ticket> findByTicketCode(String ticketCode);
    Optional<Ticket> findByIdAndDeletedAtIsNull(Long id);
    List<Ticket> findByDeletedAtIsNull();
    List<Ticket> findByParticipantIdAndDeletedAtIsNull(Long participantId);
    List<Ticket> findByTicketCategory_Event_IdAndDeletedAtIsNullOrderByParticipant_NameAsc(Long eventId);
    boolean existsByParticipantIdAndTicketCategory_Event_IdAndDeletedAtIsNull(Long participantId, Long eventId);
}
