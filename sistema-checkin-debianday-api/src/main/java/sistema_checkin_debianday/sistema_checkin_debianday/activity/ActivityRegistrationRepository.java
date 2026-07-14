package sistema_checkin_debianday.sistema_checkin_debianday.activity;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ActivityRegistrationRepository extends JpaRepository<ActivityRegistration, Long> {
    Optional<ActivityRegistration> findByTicketIdAndActivityId(Long ticketId, Long activityId);
    java.util.List<ActivityRegistration> findByTicket_Participant_Id(Long participantId);
    java.util.List<ActivityRegistration> findByActivityIdOrderByTicket_Participant_NameAsc(Long activityId);
}
