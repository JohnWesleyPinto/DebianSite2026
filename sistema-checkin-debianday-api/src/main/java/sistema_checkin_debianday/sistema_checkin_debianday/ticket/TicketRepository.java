package sistema_checkin_debianday.sistema_checkin_debianday.ticket;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface TicketRepository extends JpaRepository<Ticket, Long> {
    Optional<Ticket> findByTicketCode(String ticketCode);
    Optional<Ticket> findByParticipantId(Long participantId);
    boolean existsByParticipantIdAndTicketCategory_Event_Id(Long participantId, Long eventId);
}
