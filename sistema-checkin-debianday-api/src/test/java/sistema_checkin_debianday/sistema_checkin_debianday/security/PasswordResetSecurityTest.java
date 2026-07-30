package sistema_checkin_debianday.sistema_checkin_debianday.security;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.WebApplicationContext;
import sistema_checkin_debianday.sistema_checkin_debianday.user.*;

import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@Transactional
public class PasswordResetSecurityTest {

    private MockMvc mockMvc;

    @Autowired
    private WebApplicationContext webApplicationContext;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordResetTokenRepository passwordResetTokenRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private User testUser;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.webAppContextSetup(webApplicationContext)
                .apply(springSecurity())
                .build();

        long timestamp = System.currentTimeMillis() % 10000000;
        testUser = User.builder()
                .name("Security Reset Test User")
                .email("sec_reset_" + timestamp + "@example.com")
                .passwordHash(passwordEncoder.encode("OldPassword123"))
                .role(UserRole.PARTICIPANT)
                .selfRegistered(true)
                .cpf(validCpf(timestamp + 10))
                .lgpdAccepted(true)
                .build();
        testUser = userRepository.save(testUser);
    }

    @Test
    void forgotPassword_GeneratesTokenAndReturnsGenericMessage() throws Exception {
        String body = """
                {
                    "email": "%s"
                }
                """.formatted(testUser.getEmail());

        mockMvc.perform(post("/api/auth/forgot-password")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").exists());

        // Verify a reset token was created in DB
        PasswordResetToken token = passwordResetTokenRepository.findAll().stream()
                .filter(t -> t.getEmail().equalsIgnoreCase(testUser.getEmail()))
                .findFirst()
                .orElse(null);

        assertNotNull(token);
        assertFalse(token.isUsed());
        assertTrue(token.getExpiresAt().isAfter(LocalDateTime.now()));
        assertTrue(token.getExpiresAt().isBefore(LocalDateTime.now().plusMinutes(16)));
    }

    @Test
    void forgotPassword_NonExistentEmail_ReturnsGenericOkToPreventEmailEnumeration() throws Exception {
        String body = """
                {
                    "email": "nonexistent_email_12345@example.com"
                }
                """;

        mockMvc.perform(post("/api/auth/forgot-password")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
                .andExpect(status().isOk());
    }

    @Test
    void resetPassword_SuccessWithValidToken_EncodesWithBCryptAndInvalidatesToken() throws Exception {
        PasswordResetToken resetToken = PasswordResetToken.builder()
                .email(testUser.getEmail())
                .token("valid-security-token-123")
                .expiresAt(LocalDateTime.now().plusMinutes(15))
                .used(false)
                .build();
        passwordResetTokenRepository.save(resetToken);

        String body = """
                {
                    "token": "valid-security-token-123",
                    "newPassword": "NewStrongPassword456"
                }
                """;

        mockMvc.perform(post("/api/auth/reset-password")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Sua senha foi redefinida com sucesso!"));

        // Verify password in database was updated with BCrypt
        User updatedUser = userRepository.findByEmail(testUser.getEmail()).orElseThrow();
        assertTrue(passwordEncoder.matches("NewStrongPassword456", updatedUser.getPasswordHash()));

        // Verify token is now marked as used
        PasswordResetToken updatedToken = passwordResetTokenRepository.findByToken("valid-security-token-123").orElseThrow();
        assertTrue(updatedToken.isUsed());
    }

    @Test
    void resetPassword_FailsWhenTokenIsUsedTwice() throws Exception {
        PasswordResetToken resetToken = PasswordResetToken.builder()
                .email(testUser.getEmail())
                .token("used-security-token-456")
                .expiresAt(LocalDateTime.now().plusMinutes(15))
                .used(true)
                .build();
        passwordResetTokenRepository.save(resetToken);

        String body = """
                {
                    "token": "used-security-token-456",
                    "newPassword": "AnotherPassword789"
                }
                """;

        mockMvc.perform(post("/api/auth/reset-password")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Este link de redefinição já foi utilizado."));
    }

    @Test
    void resetPassword_FailsWhenTokenIsExpired() throws Exception {
        PasswordResetToken resetToken = PasswordResetToken.builder()
                .email(testUser.getEmail())
                .token("expired-security-token-789")
                .expiresAt(LocalDateTime.now().minusMinutes(1)) // Expired
                .used(false)
                .build();
        passwordResetTokenRepository.save(resetToken);

        String body = """
                {
                    "token": "expired-security-token-789",
                    "newPassword": "AnotherPassword789"
                }
                """;

        mockMvc.perform(post("/api/auth/reset-password")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Este link de redefinição expirou (validade de 15 minutos). Solicite um novo link."));
    }

    private static String validCpf(long seed) {
        String base = String.format("%09d", Math.floorMod(seed, 900_000_000L) + 100_000_000L);
        String first = base + checkDigit(base);
        return first + checkDigit(first);
    }

    private static int checkDigit(String cpf) {
        int sum = 0;
        for (int i = 0; i < cpf.length(); i++) {
            sum += Character.getNumericValue(cpf.charAt(i)) * (cpf.length() + 1 - i);
        }
        int digit = (sum * 10) % 11;
        return digit == 10 || digit == 11 ? 0 : digit;
    }
}
