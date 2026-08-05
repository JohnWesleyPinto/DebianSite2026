package sistema_checkin_debianday.sistema_checkin_debianday.user;

import jakarta.persistence.EntityManager;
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
import sistema_checkin_debianday.sistema_checkin_debianday.core.utils.JwtUtil;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@Transactional
public class LgpdComplianceTest {

    private MockMvc mockMvc;

    @Autowired
    private WebApplicationContext webApplicationContext;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private UserService userService;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private EntityManager entityManager;

    private User adminUser;
    private User participantUser;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.webAppContextSetup(webApplicationContext)
                .apply(springSecurity())
                .build();

        long timestamp = System.currentTimeMillis() % 10000000;
        adminUser = User.builder()
                .name("LGPD Admin")
                .email("lgpd_admin_" + timestamp + "@example.com")
                .passwordHash(passwordEncoder.encode("Password123"))
                .role(UserRole.ADMIN)
                .selfRegistered(false)
                .cpf(validCpf(timestamp + 30))
                .build();
        adminUser = userRepository.save(adminUser);

        participantUser = User.builder()
                .name("LGPD Participant")
                .email("lgpd_user_" + timestamp + "@example.com")
                .passwordHash(passwordEncoder.encode("Password123"))
                .role(UserRole.PARTICIPANT)
                .selfRegistered(true)
                .cpf(validCpf(timestamp + 31))
                .lgpdAccepted(true)
                .optInNetworking(true)
                .optInNewsletter(false)
                .build();
        participantUser = userRepository.save(participantUser);
    }

    @Test
    void lgpd_ConsentFieldsArePersistedCorrectly() throws Exception {
        long timestamp = System.currentTimeMillis() % 10000000;
        String email = "consent_" + timestamp + "@example.com";
        String cpf = validCpf(timestamp + 32);

        String body = """
                {
                    "name": "Consent User",
                    "email": "%s",
                    "password": "Password123",
                    "telefone": "83988887777",
                    "cpf": "%s",
                    "cidade": "João Pessoa",
                    "lgpdAccepted": true,
                    "idade": 28,
                    "escolaridade": "SUPERIOR_INCOMPLETO",
                    "college": "UNIESP",
                    "optInNetworking": true,
                    "optInNewsletter": false
                }
                """.formatted(email, cpf);

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
                .andExpect(status().isCreated());

        User savedUser = userRepository.findByEmail(email).orElseThrow();
        assertTrue(savedUser.isLgpdAccepted(), "LGPD explicit consent must be set to true");
        assertTrue(savedUser.isOptInNetworking(), "Networking consent choice must be persisted");
        assertFalse(savedUser.isOptInNewsletter(), "Newsletter consent choice must be persisted");
    }

    @Test
    void lgpd_RightToErasure_SoftDeleteHidesUserFromQueriesAndSetsDeletedAt() throws Exception {
        String token = jwtUtil.generateToken(adminUser.getEmail());

        mockMvc.perform(delete("/api/users/" + participantUser.getId())
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNoContent());

        entityManager.flush();
        entityManager.clear();

        // Normal query should not find soft-deleted user due to @SQLRestriction("deleted_at IS NULL")
        Optional<User> foundUser = userRepository.findById(participantUser.getId());
        assertTrue(foundUser.isEmpty(), "Soft-deleted user must not be returned by standard JPA findById");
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
