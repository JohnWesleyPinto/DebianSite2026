package sistema_checkin_debianday.sistema_checkin_debianday.activity;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ActivityRegistrationRepository extends JpaRepository<ActivityRegistration, Long> {
    Optional<ActivityRegistration> findByTicketIdAndActivityIdAndDeletedAtIsNull(Long ticketId, Long activityId);
    Optional<ActivityRegistration> findByIdAndDeletedAtIsNull(Long id);
    java.util.List<ActivityRegistration> findByDeletedAtIsNull();
    java.util.List<ActivityRegistration> findByTicketIdAndDeletedAtIsNull(Long ticketId);
    java.util.List<ActivityRegistration> findByTicket_Participant_IdAndDeletedAtIsNull(Long participantId);
    java.util.List<ActivityRegistration> findByActivityIdAndDeletedAtIsNullOrderByTicket_Participant_NameAsc(Long activityId);
}
