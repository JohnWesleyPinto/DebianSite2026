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
import sistema_checkin_debianday.sistema_checkin_debianday.core.utils.JwtUtil;
import sistema_checkin_debianday.sistema_checkin_debianday.user.*;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@Transactional
public class OwaspSecurityIntegrationTest {

    private MockMvc mockMvc;

    @Autowired
    private WebApplicationContext webApplicationContext;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    private User participantUser;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.webAppContextSetup(webApplicationContext)
                .apply(springSecurity())
                .build();

        long timestamp = System.currentTimeMillis() % 10000000;
        participantUser = User.builder()
                .name("OWASP Test User")
                .email("owasp_" + timestamp + "@example.com")
                .passwordHash(passwordEncoder.encode("Password123"))
                .role(UserRole.PARTICIPANT)
                .selfRegistered(true)
                .cpf(validCpf(timestamp + 20))
                .build();
        participantUser = userRepository.save(participantUser);
    }

    @Test
    void owaspA01_BrokenAccessControl_UnauthenticatedRequestToUsersEndpoint_ReturnsForbiddenOrUnauthorized() throws Exception {
        mockMvc.perform(get("/api/users")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
    }

    @Test
    void owaspA01_BrokenAccessControl_ParticipantAccessToAdminEndpoint_ReturnsForbidden() throws Exception {
        String token = jwtUtil.generateToken(participantUser.getEmail());

        mockMvc.perform(get("/api/users")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
    }

    @Test
    void owaspA03_Injection_XssSanitization_StripsOrEncodesXssPayload() throws Exception {
        long timestamp = System.currentTimeMillis() % 10000000;
        String xssPayload = "<script>alert('xss')</script>John Doe";
        String email = "xss_" + timestamp + "@example.com";
        String cpf = validCpf(timestamp + 21);

        String body = """
                {
                    "name": "%s",
                    "email": "%s",
                    "password": "Password123",
                    "telefone": "83999998888",
                    "cpf": "%s",
                    "cidade": "João Pessoa",
                    "lgpdAccepted": true,
                    "idade": 25,
                    "escolaridade": "SUPERIOR_COMPLETO",
                    "college": "UFPB"
                }
                """.formatted(xssPayload, email, cpf);

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
                .andExpect(status().isCreated());

        User savedUser = userRepository.findByEmail(email).orElseThrow();
        // Verify script tag is sanitized / stripped by InputSanitizer
        assertFalse(savedUser.getName().contains("<script>"), "Input should be sanitized against XSS script tags");
    }

    @Test
    void owaspA03_Injection_SqlInjectionPayload_HandledSafelyByJpa() throws Exception {
        String sqlInjectionEmail = "' OR '1'='1";
        String body = """
                {
                    "email": "%s",
                    "password": "Password123"
                }
                """.formatted(sqlInjectionEmail);

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
                .andExpect(status().isBadRequest()); // Bean validation fails due to invalid email format
    }

    @Test
    void owaspA07_AuthFailures_InvalidCredentials_ReturnsBadRequestOrUnauthorized() throws Exception {
        String body = """
                {
                    "email": "%s",
                    "password": "WrongPassword999"
                }
                """.formatted(participantUser.getEmail());

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
                .andExpect(status().isBadRequest());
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
