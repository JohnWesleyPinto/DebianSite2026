package sistema_checkin_debianday.sistema_checkin_debianday.checkin;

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
import sistema_checkin_debianday.sistema_checkin_debianday.activity.Activity;
import sistema_checkin_debianday.sistema_checkin_debianday.activity.ActivityRepository;
import sistema_checkin_debianday.sistema_checkin_debianday.activity.ActivityStatus;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.*;
import sistema_checkin_debianday.sistema_checkin_debianday.user.User;
import sistema_checkin_debianday.sistema_checkin_debianday.user.UserRepository;
import sistema_checkin_debianday.sistema_checkin_debianday.user.UserRole;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@Transactional
public class CheckInIntegrationTest {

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
        private ActivityRepository activityRepository;

        @Autowired
        private JwtUtil jwtUtil;

        private User testUser;
        private User operatorUser;
        private Event testEvent;
        private TicketCategory standardCategory;
        private Ticket testTicket;
        private long testTimestamp;

        @BeforeEach
        void setUp() {
                mockMvc = MockMvcBuilders.webAppContextSetup(webApplicationContext)
                                .apply(springSecurity())
                                .build();

                testTimestamp = System.currentTimeMillis() % 10000000;
                long base = testTimestamp * 10;
                String testUserCpf = validCpf(base + 1);
                String operatorUserCpf = validCpf(base + 2);

                testUser = User.builder()
                                .name("Participant User")
                                .email("participant_" + testTimestamp + "@example.com")
                                .passwordHash("hashedpassword")
                                .role(UserRole.PARTICIPANT)
                                .contato("Emergency Contato")
                                .telefone("83988887777")
                                .cpf(testUserCpf)
                                .cidade("João Pessoa")
                                .build();
                testUser = userRepository.save(testUser);

                operatorUser = User.builder()
                                .name("Operator User")
                                .email("operator_" + testTimestamp + "@example.com")
                                .passwordHash("hashedpassword")
                                .role(UserRole.ADMIN)
                                .contato("Operator Contato")
                                .telefone("83911112222")
                                .cpf(operatorUserCpf)
                                .cidade("João Pessoa")
                                .build();
                operatorUser = userRepository.save(operatorUser);

                testEvent = Event.builder()
                                .organizer(operatorUser)
                                .title("Check-In Test Event")
                                .description("Test Description")
                                .location("Online")
                                .startDateTime(LocalDateTime.now().plusDays(1))
                                .endDateTime(LocalDateTime.now().plusDays(2))
                                .status(EventStatus.PUBLISHED)
                                .build();
                testEvent = eventRepository.save(testEvent);

                standardCategory = TicketCategory.builder()
                                .event(testEvent)
                                .name("Padrão")
                                .price(BigDecimal.ZERO)
                                .maxCapacity(100)
                                .soldQuantity(1)
                                .build();
                standardCategory = ticketCategoryRepository.save(standardCategory);

                testTicket = Ticket.builder()
                                .ticketCategory(standardCategory)
                                .participant(testUser)
                                .status(TicketStatus.ISSUED)
                                .qrCodePayload("QR_CODE_DATA_9876")
                                .purchasedAt(LocalDateTime.now())
                                .build();
                testTicket = ticketRepository.save(testTicket);
        }

        @Test
        void checkInViaCpf_Success_Clean() throws Exception {
                String operatorToken = jwtUtil.generateToken(operatorUser.getEmail());

                String requestBody = String.format("""
                                {
                                    "cpf": "%s",
                                    "type": "CHECK_IN"
                                }
                                """, testUser.getCpf());

                mockMvc.perform(post("/api/checkins/scan")
                                .header("Authorization", "Bearer " + operatorToken)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(requestBody))
                                .andExpect(status().isCreated())
                                .andExpect(jsonPath("$.success").value(true))
                                .andExpect(jsonPath("$.type").value("CHECK_IN"))
                                .andExpect(jsonPath("$.ticket.id").value(testTicket.getId()));

                Ticket updatedTicket = ticketRepository.findById(testTicket.getId()).orElseThrow();
                assertEquals(TicketStatus.USED, updatedTicket.getStatus());
                assertNotNull(updatedTicket.getCheckedInAt());
        }

        @Test
        void selfCheckIn_UsesAuthenticatedParticipantsTicketAndRejectsDuplicate() throws Exception {
                testEvent.setStartDateTime(LocalDateTime.now().minusMinutes(10));
                testEvent.setEndDateTime(LocalDateTime.now().plusHours(2));
                eventRepository.save(testEvent);
                String participantToken = jwtUtil.generateToken(testUser.getEmail());

                mockMvc.perform(post("/api/events/" + testEvent.getId() + "/self-checkin")
                                .header("Authorization", "Bearer " + participantToken))
                                .andExpect(status().isCreated())
                                .andExpect(jsonPath("$.success").value(true))
                                .andExpect(jsonPath("$.ticket.id").value(testTicket.getId()));

                mockMvc.perform(post("/api/events/" + testEvent.getId() + "/self-checkin")
                                .header("Authorization", "Bearer " + participantToken))
                                .andExpect(status().isBadRequest())
                                .andExpect(jsonPath("$.error").value("Seu check-in já foi realizado."));
        }

        @Test
        void selfActivityCheckIn_ConfirmsPresenceAndRejectsDuplicate() throws Exception {
                Activity activity = activityRepository.save(Activity.builder()
                                .event(testEvent)
                                .title("Atividade de teste")
                                .description("Descrição")
                                .speaker("Palestrante")
                                .startDateTime(LocalDateTime.now().minusMinutes(10))
                                .endDateTime(LocalDateTime.now().plusHours(1))
                                .location("Sala 1")
                                .maxCapacity(20)
                                .status(ActivityStatus.OPEN)
                                .build());
                String participantToken = jwtUtil.generateToken(testUser.getEmail());

                mockMvc.perform(post("/api/activities/" + activity.getId() + "/self-checkin")
                                .header("Authorization", "Bearer " + participantToken))
                                .andExpect(status().isCreated())
                                .andExpect(jsonPath("$.success").value(true))
                                .andExpect(jsonPath("$.activity.id").value(activity.getId()));

                mockMvc.perform(post("/api/activities/" + activity.getId() + "/self-checkin")
                                .header("Authorization", "Bearer " + participantToken))
                                .andExpect(status().isBadRequest())
                                .andExpect(jsonPath("$.error").value("Seu check-in nesta atividade já foi realizado."));
        }

        @Test
        void checkInViaCpf_Success_Formatted() throws Exception {
                String operatorToken = jwtUtil.generateToken(operatorUser.getEmail());
                String formattedCpf = testUser.getCpf().replaceAll("(\\d{3})(\\d{3})(\\d{3})(\\d{2})", "$1.$2.$3-$4");

                String requestBody = String.format("""
                                {
                                    "cpf": "%s",
                                    "type": "CHECK_IN"
                                }
                                """, formattedCpf);

                mockMvc.perform(post("/api/checkins/scan")
                                .header("Authorization", "Bearer " + operatorToken)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(requestBody))
                                .andExpect(status().isCreated())
                                .andExpect(jsonPath("$.success").value(true))
                                .andExpect(jsonPath("$.type").value("CHECK_IN"));

                Ticket updatedTicket = ticketRepository.findById(testTicket.getId()).orElseThrow();
                assertEquals(TicketStatus.USED, updatedTicket.getStatus());
        }

        @Test
        void deleteCheckOut_RecomputesTicketStatus() throws Exception {
                String operatorToken = jwtUtil.generateToken(operatorUser.getEmail());

                mockMvc.perform(post("/api/checkins/scan")
                                .header("Authorization", "Bearer " + operatorToken)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(String.format("""
                                                {
                                                    "ticketId": %d,
                                                    "type": "CHECK_IN"
                                                }
                                                """, testTicket.getId())))
                                .andExpect(status().isCreated());

                String checkoutResponse = mockMvc.perform(post("/api/checkins/scan")
                                .header("Authorization", "Bearer " + operatorToken)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(String.format("""
                                                {
                                                    "ticketId": %d,
                                                    "type": "CHECK_OUT"
                                                }
                                                """, testTicket.getId())))
                                .andExpect(status().isCreated())
                                .andReturn()
                                .getResponse()
                                .getContentAsString();

                Number checkoutId = com.jayway.jsonpath.JsonPath.read(checkoutResponse, "$.id");

                mockMvc.perform(delete("/api/checkins/" + checkoutId.longValue())
                                .header("Authorization", "Bearer " + operatorToken))
                                .andExpect(status().isNoContent());

                Ticket updatedTicket = ticketRepository.findById(testTicket.getId()).orElseThrow();
                assertEquals(TicketStatus.USED, updatedTicket.getStatus());
                assertNotNull(updatedTicket.getCheckedInAt());
                assertNull(updatedTicket.getCheckedOutAt());
        }

        @Test
        void checkInViaCpf_UserNotFound_ThrowsError() throws Exception {
                String operatorToken = jwtUtil.generateToken(operatorUser.getEmail());

                String requestBody = """
                                {
                                    "cpf": "70000000078",
                                    "type": "CHECK_IN"
                                }
                                """;

                mockMvc.perform(post("/api/checkins/scan")
                                .header("Authorization", "Bearer " + operatorToken)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(requestBody))
                                .andExpect(status().isBadRequest())
                                .andExpect(jsonPath("$.error").value("Usuário com este CPF não cadastrado"));
        }

        @Test
        void checkInViaCpf_TicketNotFound_ThrowsError() throws Exception {
                String operatorToken = jwtUtil.generateToken(operatorUser.getEmail());
                long base = testTimestamp * 10;
                String noTicketUserCpf = validCpf(base + 3);

                User noTicketUser = User.builder()
                                .name("No Ticket User")
                                .email("noticket_" + testTimestamp + "@example.com")
                                .passwordHash("hashedpassword")
                                .role(UserRole.PARTICIPANT)
                                .contato("Emergency Contato")
                                .telefone("83988887777")
                                .cpf(noTicketUserCpf)
                                .cidade("João Pessoa")
                                .build();
                noTicketUser = userRepository.save(noTicketUser);

                String requestBody = String.format("""
                                {
                                    "cpf": "%s",
                                    "type": "CHECK_IN"
                                }
                                """, noTicketUser.getCpf());

                mockMvc.perform(post("/api/checkins/scan")
                                .header("Authorization", "Bearer " + operatorToken)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(requestBody))
                                .andExpect(status().isBadRequest())
                                .andExpect(jsonPath("$.error").value("Ticket não encontrado para o usuário"));
        }

        @Test
        void userRegistration_MissingFields_ReturnsBadRequest() throws Exception {
                String registerBody = """
                                {
                                    "name": "Invalid Register",
                                    "email": "invalid@example.com",
                                    "password": "password123"
                                }
                                """;

                mockMvc.perform(post("/api/auth/register")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(registerBody))
                                .andExpect(status().isBadRequest());
        }

        @Test
        void userRegistration_Success_WithOptionalCpf() throws Exception {
                long base = testTimestamp * 10;
                String freshUserCpf = validCpf(base + 4);
                String email = "validuser_" + testTimestamp + "@example.com";
                String registerBody = String.format("""
                                {
                                    "name": "Valid User",
                                    "email": "%s",
                                    "password": "password123",
                                    "contato": "Emergency Contact",
                                    "telefone": "83988887777",
                                    "cpf": "%s",
                                    "cidade": "João Pessoa",
                                    "lgpdAccepted": true,
                                    "idade": 30,
                                    "escolaridade": "SUPERIOR_COMPLETO",
                                    "college": "IFPB"
                                }
                                """, email, freshUserCpf);

                mockMvc.perform(post("/api/auth/register")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(registerBody))
                                .andExpect(status().isCreated())
                                .andExpect(jsonPath("$.email").value(email));

                User savedUser = userRepository.findByEmail(email).orElseThrow();
                assertEquals("Emergency Contact", savedUser.getContato());
                assertEquals("83988887777", savedUser.getTelefone());
                assertEquals(freshUserCpf, savedUser.getCpf());
                assertEquals("João Pessoa", savedUser.getCidade());
        }

        @Test
        void userRegistration_DuplicateCpf_ThrowsError() throws Exception {
                String formattedCpf = testUser.getCpf().replaceAll("(\\d{3})(\\d{3})(\\d{3})(\\d{2})", "$1.$2.$3-$4");
                String registerBody = String.format("""
                                {
                                    "name": "Duplicate User",
                                    "email": "duplicate_%d@example.com",
                                    "password": "password123",
                                    "contato": "Emergency Contact",
                                    "telefone": "83988887777",
                                    "cpf": "%s",
                                    "cidade": "João Pessoa",
                                    "lgpdAccepted": true,
                                    "idade": 30,
                                    "escolaridade": "SUPERIOR_COMPLETO",
                                    "college": "IFPB"
                                }
                                """, testTimestamp, formattedCpf);

                mockMvc.perform(post("/api/auth/register")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(registerBody))
                                .andExpect(status().isBadRequest())
                                .andExpect(jsonPath("$.error").value("CPF já cadastrado"));
        }

        @Test
        void multipleCheckInCheckOut_WithExplicitType() throws Exception {
                String operatorToken = jwtUtil.generateToken(operatorUser.getEmail());

                mockMvc.perform(post("/api/checkins/scan")
                                .header("Authorization", "Bearer " + operatorToken)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(String.format("{\"cpf\": \"%s\", \"type\": \"CHECK_IN\"}", testUser.getCpf())))
                                .andExpect(status().isCreated())
                                .andExpect(jsonPath("$.type").value("CHECK_IN"));
                assertEquals(TicketStatus.USED,
                                ticketRepository.findById(testTicket.getId()).orElseThrow().getStatus());

                mockMvc.perform(post("/api/checkins/scan")
                                .header("Authorization", "Bearer " + operatorToken)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(String.format("{\"cpf\": \"%s\", \"type\": \"CHECK_OUT\"}",
                                                testUser.getCpf())))
                                .andExpect(status().isCreated())
                                .andExpect(jsonPath("$.type").value("CHECK_OUT"));
                assertEquals(TicketStatus.USED_OUT,
                                ticketRepository.findById(testTicket.getId()).orElseThrow().getStatus());

                mockMvc.perform(post("/api/checkins/scan")
                                .header("Authorization", "Bearer " + operatorToken)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(String.format("{\"cpf\": \"%s\", \"type\": \"CHECK_IN\"}", testUser.getCpf())))
                                .andExpect(status().isCreated())
                                .andExpect(jsonPath("$.type").value("CHECK_IN"));
                assertEquals(TicketStatus.USED,
                                ticketRepository.findById(testTicket.getId()).orElseThrow().getStatus());

                mockMvc.perform(post("/api/checkins/scan")
                                .header("Authorization", "Bearer " + operatorToken)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(String.format("{\"cpf\": \"%s\", \"type\": \"CHECK_OUT\"}",
                                                testUser.getCpf())))
                                .andExpect(status().isCreated())
                                .andExpect(jsonPath("$.type").value("CHECK_OUT"));
                assertEquals(TicketStatus.USED_OUT,
                                ticketRepository.findById(testTicket.getId()).orElseThrow().getStatus());
        }

        @Test
        void multipleCheckInCheckOut_WithAutoToggle() throws Exception {
                String operatorToken = jwtUtil.generateToken(operatorUser.getEmail());

                mockMvc.perform(post("/api/checkins/scan")
                                .header("Authorization", "Bearer " + operatorToken)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(String.format("{\"cpf\": \"%s\"}", testUser.getCpf())))
                                .andExpect(status().isCreated())
                                .andExpect(jsonPath("$.type").value("CHECK_IN"));
                assertEquals(TicketStatus.USED,
                                ticketRepository.findById(testTicket.getId()).orElseThrow().getStatus());

                mockMvc.perform(post("/api/checkins/scan")
                                .header("Authorization", "Bearer " + operatorToken)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(String.format("{\"cpf\": \"%s\"}", testUser.getCpf())))
                                .andExpect(status().isCreated())
                                .andExpect(jsonPath("$.type").value("CHECK_OUT"));
                assertEquals(TicketStatus.USED_OUT,
                                ticketRepository.findById(testTicket.getId()).orElseThrow().getStatus());

                mockMvc.perform(post("/api/checkins/scan")
                                .header("Authorization", "Bearer " + operatorToken)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(String.format("{\"cpf\": \"%s\"}", testUser.getCpf())))
                                .andExpect(status().isCreated())
                                .andExpect(jsonPath("$.type").value("CHECK_IN"));
                assertEquals(TicketStatus.USED,
                                ticketRepository.findById(testTicket.getId()).orElseThrow().getStatus());

                mockMvc.perform(post("/api/checkins/scan")
                                .header("Authorization", "Bearer " + operatorToken)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(String.format("{\"cpf\": \"%s\"}", testUser.getCpf())))
                                .andExpect(status().isCreated())
                                .andExpect(jsonPath("$.type").value("CHECK_OUT"));
                assertEquals(TicketStatus.USED_OUT,
                                ticketRepository.findById(testTicket.getId()).orElseThrow().getStatus());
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
