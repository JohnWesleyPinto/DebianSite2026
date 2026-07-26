package sistema_checkin_debianday.sistema_checkin_debianday.event;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface EventRepository extends JpaRepository<Event, Long> {
    List<Event> findByDeletedAtIsNull();
    Optional<Event> findByIdAndDeletedAtIsNull(Long id);
    boolean existsByOrganizerIdAndDeletedAtIsNull(Long organizerId);
}
