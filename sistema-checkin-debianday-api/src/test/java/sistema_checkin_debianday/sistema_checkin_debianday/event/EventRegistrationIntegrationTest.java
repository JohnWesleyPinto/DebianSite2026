package sistema_checkin_debianday.sistema_checkin_debianday.event;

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
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.*;
import sistema_checkin_debianday.sistema_checkin_debianday.user.User;
import sistema_checkin_debianday.sistema_checkin_debianday.user.UserRepository;
import sistema_checkin_debianday.sistema_checkin_debianday.user.UserRole;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@Transactional
public class EventRegistrationIntegrationTest {

        private MockMvc mockMvc;

        @Autowired
        private WebApplicationContext webApplicationContext;

        @Autowired
        private UserRepository userRepository;

        @Autowired
        private EventRepository eventRepository;

        @Autowired
        private TicketCategoryRepository ticketCategoryRepository;

        @Autowired
        private TicketRepository ticketRepository;

        @Autowired
        private JwtUtil jwtUtil;

        private User testUser;
        private Event testEvent;
        private TicketCategory standardCategory;

        @BeforeEach
        void setUp() {
                mockMvc = MockMvcBuilders.webAppContextSetup(webApplicationContext)
                                .apply(springSecurity())
                                .build();

                testUser = User.builder()
                                .name("Test User")
                                .email("testuser_" + System.currentTimeMillis() + "@example.com")
                                .passwordHash("hashedpassword")
                                .role(UserRole.PARTICIPANT)
                                .build();
                testUser = userRepository.save(testUser);

                User organizer = User.builder()
                                .name("Test Organizer")
                                .email("organizer_" + System.currentTimeMillis() + "@example.com")
                                .passwordHash("hashedpassword")
                                .role(UserRole.ORGANIZER)
                                .build();
                organizer = userRepository.save(organizer);

                testEvent = Event.builder()
                                .organizer(organizer)
                                .title("Integration Test Event")
                                .description("Test Description")
                                .location("Online")
                                .startDateTime(LocalDateTime.now().minusMinutes(10))
                                .endDateTime(LocalDateTime.now().plusDays(2))
                                .status(EventStatus.PUBLISHED)
                                .build();
                testEvent = eventRepository.save(testEvent);

                standardCategory = TicketCategory.builder()
                                .event(testEvent)
                                .name("Padrão")
                                .price(BigDecimal.ZERO)
                                .maxCapacity(2)
                                .soldQuantity(0)
                                .build();
                standardCategory = ticketCategoryRepository.save(standardCategory);
        }

        @Test
        void registerToEvent_Success_POST() throws Exception {
                String token = jwtUtil.generateToken(testUser.getEmail());

                mockMvc.perform(post("/api/events/" + testEvent.getId() + "/register")
                                .header("Authorization", "Bearer " + token)
                                .contentType(MediaType.APPLICATION_JSON))
                                .andExpect(status().isCreated())
                                .andExpect(jsonPath("$.ticketCategory.name").value("Padrão"))
                                .andExpect(jsonPath("$.participant.email").value(testUser.getEmail()));

                // Verify ticket exists
                boolean exists = ticketRepository.existsByParticipantIdAndTicketCategory_Event_Id(testUser.getId(),
                                testEvent.getId());
                assertTrue(exists);

                // Verify category sold quantity updated
                TicketCategory updatedCategory = ticketCategoryRepository.findById(standardCategory.getId())
                                .orElseThrow();
                assertEquals(1, updatedCategory.getSoldQuantity());
        }

        @Test
        void registerToEvent_Success_GET_WithTokenParameter() throws Exception {
                String token = jwtUtil.generateToken(testUser.getEmail());

                mockMvc.perform(get("/api/events/" + testEvent.getId() + "/register?token=" + token)
                                .contentType(MediaType.APPLICATION_JSON))
                                .andExpect(status().isOk())
                                .andExpect(jsonPath("$.ticketCategory.name").value("Padrão"))
                                .andExpect(jsonPath("$.participant.email").value(testUser.getEmail()));

                // Verify ticket exists
                boolean exists = ticketRepository.existsByParticipantIdAndTicketCategory_Event_Id(testUser.getId(),
                                testEvent.getId());
                assertTrue(exists);
        }

        @Test
        void registerToEvent_AlreadyRegistered_ReturnsBadRequest() throws Exception {
                String token = jwtUtil.generateToken(testUser.getEmail());

                // First registration
                mockMvc.perform(post("/api/events/" + testEvent.getId() + "/register")
                                .header("Authorization", "Bearer " + token))
                                .andExpect(status().isCreated());

                // Second registration should fail
                mockMvc.perform(post("/api/events/" + testEvent.getId() + "/register")
                                .header("Authorization", "Bearer " + token))
                                .andExpect(status().isBadRequest())
                                .andExpect(jsonPath("$.error").value("Usuário já está inscrito neste evento"));
        }

        @Test
        void registerToEvent_BeforeWindow_ReturnsBadRequest() throws Exception {
                String token = jwtUtil.generateToken(testUser.getEmail());
                testEvent.setStartDateTime(LocalDateTime.now().plusHours(2));
                testEvent.setEndDateTime(LocalDateTime.now().plusHours(4));
                eventRepository.save(testEvent);

                mockMvc.perform(post("/api/events/" + testEvent.getId() + "/register")
                                .header("Authorization", "Bearer " + token))
                                .andExpect(status().isBadRequest())
                                .andExpect(jsonPath("$.error").value("Inscrições disponíveis apenas de 30 minutos antes do início até o fim do evento"));
        }

        @Test
        void registerToEvent_FullCapacity_ReturnsBadRequest() throws Exception {
                // Create another participant
                User otherUser1 = User.builder()
                                .name("Other User 1")
                                .email("other1_" + System.currentTimeMillis() + "@example.com")
                                .passwordHash("hashedpassword")
                                .role(UserRole.PARTICIPANT)
                                .build();
                otherUser1 = userRepository.save(otherUser1);

                User otherUser2 = User.builder()
                                .name("Other User 2")
                                .email("other2_" + System.currentTimeMillis() + "@example.com")
                                .passwordHash("hashedpassword")
                                .role(UserRole.PARTICIPANT)
                                .build();
                otherUser2 = userRepository.save(otherUser2);

                // Fill standard capacity (maxCapacity is 2)
                String token1 = jwtUtil.generateToken(otherUser1.getEmail());
                mockMvc.perform(post("/api/events/" + testEvent.getId() + "/register")
                                .header("Authorization", "Bearer " + token1))
                                .andExpect(status().isCreated());

                String token2 = jwtUtil.generateToken(otherUser2.getEmail());
                mockMvc.perform(post("/api/events/" + testEvent.getId() + "/register")
                                .header("Authorization", "Bearer " + token2))
                                .andExpect(status().isCreated());

                // Third user tries to register, capacity is reached
                String tokenTest = jwtUtil.generateToken(testUser.getEmail());
                mockMvc.perform(post("/api/events/" + testEvent.getId() + "/register")
                                .header("Authorization", "Bearer " + tokenTest))
                                .andExpect(status().isBadRequest())
                                .andExpect(jsonPath("$.error").value("Inscrições esgotadas para este evento"));
        }
}
