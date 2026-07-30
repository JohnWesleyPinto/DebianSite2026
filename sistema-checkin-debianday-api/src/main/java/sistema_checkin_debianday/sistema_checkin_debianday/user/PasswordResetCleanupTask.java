package sistema_checkin_debianday.sistema_checkin_debianday.user;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
@Slf4j
@RequiredArgsConstructor
public class PasswordResetCleanupTask {

    private final PasswordResetTokenRepository passwordResetTokenRepository;

    // Run every day at 03:00 AM
    @Scheduled(cron = "0 0 3 * * ?")
    public void cleanupExpiredTokens() {
        log.info("[PasswordResetCleanupTask] Iniciando expurgo de tokens de recuperação de senha expirados...");
        try {
            passwordResetTokenRepository.deleteByExpiresAtBefore(LocalDateTime.now().minusHours(24));
            log.info("[PasswordResetCleanupTask] Expurgo concluído com sucesso.");
        } catch (Exception e) {
            log.error("[PasswordResetCleanupTask] Erro ao expurgar tokens expirados: {}", e.getMessage());
        }
    }
}
