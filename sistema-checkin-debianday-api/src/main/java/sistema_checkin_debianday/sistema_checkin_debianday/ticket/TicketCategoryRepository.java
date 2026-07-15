package sistema_checkin_debianday.sistema_checkin_debianday.ticket;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface TicketCategoryRepository extends JpaRepository<TicketCategory, Long> {
    List<TicketCategory> findByEventIdAndDeletedAtIsNull(Long eventId);
    List<TicketCategory> findByDeletedAtIsNull();
}
