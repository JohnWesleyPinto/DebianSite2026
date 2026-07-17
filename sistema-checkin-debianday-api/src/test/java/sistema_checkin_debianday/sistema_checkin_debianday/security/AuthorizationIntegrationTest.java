package sistema_checkin_debianday.sistema_checkin_debianday.security;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.WebApplicationContext;
import sistema_checkin_debianday.sistema_checkin_debianday.core.utils.JwtUtil;
import sistema_checkin_debianday.sistema_checkin_debianday.event.Event;
import sistema_checkin_debianday.sistema_checkin_debianday.event.EventRepository;
import sistema_checkin_debianday.sistema_checkin_debianday.event.EventStatus;
import sistema_checkin_debianday.sistema_checkin_debianday.user.User;
import sistema_checkin_debianday.sistema_checkin_debianday.user.UserRepository;
import sistema_checkin_debianday.sistema_checkin_debianday.user.UserRole;

import java.time.LocalDateTime;

import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@Transactional
public class AuthorizationIntegrationTest {

    private MockMvc mockMvc;

    @Autowired
    private WebApplicationContext webApplicationContext;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EventRepository eventRepository;

    @Autowired
    private JwtUtil jwtUtil;

    private User selfRegisteredParticipant;
    private User adminCreatedParticipant;
    private User organizerUser;
    private User adminUser;
    private Event testEvent;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.webAppContextSetup(webApplicationContext)
                .apply(springSecurity())
                .build();

        long timestamp = System.currentTimeMillis() % 10000000;

        selfRegisteredParticipant = User.builder()
                .name("Self Reg Participant")
                .email("selfreg_" + timestamp + "@example.com")
                .passwordHash("hashedpassword")
                .role(UserRole.PARTICIPANT)
                .selfRegistered(true)
                .cpf(validCpf(timestamp + 1))
                .build();
        selfRegisteredParticipant = userRepository.save(selfRegisteredParticipant);

        adminCreatedParticipant = User.builder()
                .name("Admin Created Participant")
                .email("admincreated_" + timestamp + "@example.com")
                .passwordHash("hashedpassword")
                .role(UserRole.PARTICIPANT)
                .selfRegistered(false)
                .cpf(validCpf(timestamp + 2))
                .build();
        adminCreatedParticipant = userRepository.save(adminCreatedParticipant);

        organizerUser = User.builder()
                .name("Organizer User")
                .email("organizer_" + timestamp + "@example.com")
                .passwordHash("hashedpassword")
                .role(UserRole.ORGANIZER)
                .selfRegistered(false)
                .cpf(validCpf(timestamp + 3))
                .build();
        organizerUser = userRepository.save(organizerUser);

        adminUser = User.builder()
                .name("Admin User")
                .email("admin_" + timestamp + "@example.com")
                .passwordHash("hashedpassword")
                .role(UserRole.ADMIN)
                .selfRegistered(false)
                .cpf(validCpf(timestamp + 4))
                .build();
        adminUser = userRepository.save(adminUser);

        testEvent = Event.builder()
                .title("Auth Test Event")
                .description("Desc")
                .location("Online")
                .startDateTime(LocalDateTime.now().plusDays(1))
                .endDateTime(LocalDateTime.now().plusDays(2))
                .status(EventStatus.PUBLISHED)
                .organizer(organizerUser)
                .build();
        testEvent = eventRepository.save(testEvent);
    }

    @Test
    void selfRegisteredParticipant_ListUsers_ReturnsForbidden() throws Exception {
        String token = jwtUtil.generateToken(selfRegisteredParticipant.getEmail());

        mockMvc.perform(get("/api/users")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
    }

    @Test
    void selfRegisteredParticipant_ReadOtherUser_ReturnsForbidden() throws Exception {
        String token = jwtUtil.generateToken(selfRegisteredParticipant.getEmail());

        mockMvc.perform(get("/api/users/" + adminCreatedParticipant.getId())
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
    }

    @Test
    void selfRegisteredParticipant_ReadSelf_ReturnsOk() throws Exception {
        String token = jwtUtil.generateToken(selfRegisteredParticipant.getEmail());

        mockMvc.perform(get("/api/users/" + selfRegisteredParticipant.getId())
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk());
    }

    @Test
    void selfRegisteredParticipant_UpdateOtherUser_ReturnsForbidden() throws Exception {
        String token = jwtUtil.generateToken(selfRegisteredParticipant.getEmail());
        String body = """
                {
                    "name": "Updated Name",
                    "email": "updated@example.com",
                    "passwordHash": "newpassword"
                }
                """;

        mockMvc.perform(put("/api/users/" + adminCreatedParticipant.getId())
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
                .andExpect(status().isForbidden());
    }

    @Test
    void selfRegisteredParticipant_UpdateSelf_ReturnsOk() throws Exception {
        String token = jwtUtil.generateToken(selfRegisteredParticipant.getEmail());
        String body = """
                {
                    "name": "Updated Participant Name",
                    "email": "selfreg_updated@example.com",
                    "passwordHash": "newpassword123"
                }
                """;

        mockMvc.perform(put("/api/users/" + selfRegisteredParticipant.getId())
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
                .andExpect(status().isOk());
    }

    @Test
    void selfRegisteredParticipant_CreateEvent_ReturnsForbidden() throws Exception {
        String token = jwtUtil.generateToken(selfRegisteredParticipant.getEmail());
        String body = """
                {
                    "title": "Hack Event",
                    "description": "Hack",
                    "location": "Remote",
                    "startDateTime": "2026-06-15T09:00:00",
                    "endDateTime": "2026-06-16T18:00:00",
                    "status": "PUBLISHED"
                }
                """;

        mockMvc.perform(post("/api/events")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
                .andExpect(status().isForbidden());
    }

    @Test
    void organizer_CreateEvent_ReturnsCreated() throws Exception {
        String token = jwtUtil.generateToken(organizerUser.getEmail());
        String body = """
                {
                    "title": "Organizer Event",
                    "description": "Organizer Event Desc",
                    "location": "Remote",
                    "startDateTime": "2026-06-15T09:00:00",
                    "endDateTime": "2026-06-16T18:00:00",
                    "status": "PUBLISHED",
                    "organizerId": %d
                }
                """.formatted(organizerUser.getId());

        mockMvc.perform(post("/api/events")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
                .andExpect(status().isCreated());
    }

    @Test
    void organizer_DeleteEvent_ReturnsForbidden() throws Exception {
        String token = jwtUtil.generateToken(organizerUser.getEmail());

        mockMvc.perform(delete("/api/events/" + testEvent.getId())
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
    }

    @Test
    void admin_DeleteEvent_ReturnsNoContent() throws Exception {
        String token = jwtUtil.generateToken(adminUser.getEmail());

        mockMvc.perform(delete("/api/events/" + testEvent.getId())
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNoContent());
    }

    @Test
    void selfRegistrationViaAuthRegister_AlwaysForcesParticipantAndSelfRegisteredTrue() throws Exception {
        long timestamp = System.currentTimeMillis() % 10000000;
        String email = "candidate_" + timestamp + "@example.com";
        String cpf = validCpf(timestamp + 5);
        String body = """
                {
                    "name": "Candidate User",
                    "email": "%s",
                    "password": "password123",
                    "role": "ADMIN",
                    "contato": "Emergency",
                    "telefone": "83988887777",
                    "cpf": "%s",
                    "cidade": "João Pessoa",
                    "lgpdAccepted": true,
                    "idade": 30,
                    "escolaridade": "SUPERIOR_COMPLETO",
                    "college": "IFPB"
                }
                """.formatted(email, cpf);

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
                .andExpect(status().isCreated());

        User registeredUser = userRepository.findByEmail(email).orElseThrow();
        // The role must be PARTICIPANT, even if ADMIN was sent in the body
        org.junit.jupiter.api.Assertions.assertEquals(UserRole.PARTICIPANT, registeredUser.getRole());
        org.junit.jupiter.api.Assertions.assertTrue(registeredUser.isSelfRegistered());
    }

    @Test
    void admin_CreateUserViaPostUsers_CanCreateAdmin() throws Exception {
        String token = jwtUtil.generateToken(adminUser.getEmail());
        long timestamp = System.currentTimeMillis() % 10000000;
        String email = "newadmin_" + timestamp + "@example.com";
        String cpf = validCpf(timestamp + 6);
        String body = """
                {
                    "name": "New Admin User",
                    "email": "%s",
                    "passwordHash": "password123",
                    "role": "ADMIN",
                    "contato": "Emergency",
                    "telefone": "83988887777",
                    "cpf": "%s",
                    "cidade": "João Pessoa"
                }
                """.formatted(email, cpf);

        mockMvc.perform(post("/api/users")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
                .andExpect(status().isCreated());

        User registeredUser = userRepository.findByEmail(email).orElseThrow();
        org.junit.jupiter.api.Assertions.assertEquals(UserRole.ADMIN, registeredUser.getRole());
        org.junit.jupiter.api.Assertions.assertFalse(registeredUser.isSelfRegistered());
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
