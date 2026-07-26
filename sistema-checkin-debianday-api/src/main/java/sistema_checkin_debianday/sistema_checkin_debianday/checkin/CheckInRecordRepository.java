package sistema_checkin_debianday.sistema_checkin_debianday.checkin;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CheckInRecordRepository extends JpaRepository<CheckInRecord, Long> {
    void deleteByTicketId(Long ticketId);

    @Modifying
    @Query("UPDATE CheckInRecord record SET record.scannedByUser = NULL WHERE record.scannedByUser.id = :userId")
    void clearScannedByUserId(@Param("userId") Long userId);

    Optional<CheckInRecord> findFirstByTicketIdAndActivityIdAndSuccessTrueOrderByTimestampDesc(Long ticketId, Long activityId);
    List<CheckInRecord> findByTicketIdAndActivityIsNullAndSuccessTrueOrderByTimestampAsc(Long ticketId);
}
