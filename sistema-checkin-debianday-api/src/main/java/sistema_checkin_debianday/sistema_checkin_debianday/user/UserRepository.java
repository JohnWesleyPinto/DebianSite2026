package sistema_checkin_debianday.sistema_checkin_debianday.user;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    Optional<User> findByCpf(String cpf);

    @Modifying
    @Query("UPDATE User user SET user.deletedAt = CURRENT_TIMESTAMP WHERE user.id = :id")
    void softDeleteById(@Param("id") Long id);
}
