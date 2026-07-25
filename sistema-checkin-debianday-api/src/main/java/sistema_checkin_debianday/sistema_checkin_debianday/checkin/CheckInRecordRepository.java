package sistema_checkin_debianday.sistema_checkin_debianday.checkin;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CheckInRecordRepository extends JpaRepository<CheckInRecord, Long> {
    void deleteByTicketId(Long ticketId);
    Optional<CheckInRecord> findFirstByTicketIdAndActivityIdAndSuccessTrueOrderByTimestampDesc(Long ticketId, Long activityId);
    List<CheckInRecord> findByTicketIdAndActivityIsNullAndSuccessTrueOrderByTimestampAsc(Long ticketId);
}
