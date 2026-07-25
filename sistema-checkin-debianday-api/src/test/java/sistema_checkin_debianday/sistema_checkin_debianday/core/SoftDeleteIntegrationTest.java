package sistema_checkin_debianday.sistema_checkin_debianday.core;

import static org.assertj.core.api.Assertions.assertThat;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;

import sistema_checkin_debianday.sistema_checkin_debianday.activity.Activity;
import sistema_checkin_debianday.sistema_checkin_debianday.activity.ActivityRegistration;
import sistema_checkin_debianday.sistema_checkin_debianday.activity.ActivityRegistrationRepository;
import sistema_checkin_debianday.sistema_checkin_debianday.activity.ActivityRepository;
import sistema_checkin_debianday.sistema_checkin_debianday.checkin.CheckInRecord;
import sistema_checkin_debianday.sistema_checkin_debianday.checkin.CheckInRecordRepository;
import sistema_checkin_debianday.sistema_checkin_debianday.checkin.CheckInType;
import sistema_checkin_debianday.sistema_checkin_debianday.event.Event;
import sistema_checkin_debianday.sistema_checkin_debianday.event.EventRepository;
import sistema_checkin_debianday.sistema_checkin_debianday.event.EventStatus;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.Ticket;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.TicketCategory;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.TicketCategoryRepository;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.TicketRepository;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.TicketStatus;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.TicketService;
import sistema_checkin_debianday.sistema_checkin_debianday.user.User;
import sistema_checkin_debianday.sistema_checkin_debianday.user.UserRepository;
import sistema_checkin_debianday.sistema_checkin_debianday.user.UserRole;

@SpringBootTest
@Transactional
class SoftDeleteIntegrationTest {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EventRepository eventRepository;

    @Autowired
    private TicketCategoryRepository ticketCategoryRepository;

    @Autowired
    private TicketRepository ticketRepository;

    @Autowired
    private TicketService ticketService;

    @Autowired
    private ActivityRepository activityRepository;

    @Autowired
    private ActivityRegistrationRepository activityRegistrationRepository;

    @Autowired
    private CheckInRecordRepository checkInRecordRepository;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private EntityManager entityManager;

    @Test
    void repositoryDeleteSetsDeletedAtAndHidesSoftDeletedRows() {
        User user = userRepository.save(User.builder()
                .name("Soft Delete User")
                .email("softdelete_" + System.nanoTime() + "@example.com")
                .passwordHash("hash")
                .role(UserRole.PARTICIPANT)
                .build());

        Event event = eventRepository.save(Event.builder()
                .organizer(user)
                .title("Soft Delete Event")
                .description("Test")
                .location("Online")
                .startDateTime(LocalDateTime.now().plusDays(1))
                .endDateTime(LocalDateTime.now().plusDays(2))
                .status(EventStatus.PUBLISHED)
                .build());

        TicketCategory category = ticketCategoryRepository.save(TicketCategory.builder()
                .event(event)
                .name("Geral")
                .price(BigDecimal.ZERO)
                .maxCapacity(10)
                .soldQuantity(1)
                .build());

        Ticket ticket = ticketRepository.save(Ticket.builder()
                .ticketCategory(category)
                .participant(user)
                .status(TicketStatus.ISSUED)
                .purchasedAt(LocalDateTime.now())
                .build());

        Activity activity = activityRepository.save(Activity.builder()
                .event(event)
                .title("Soft Delete Activity")
                .description("Test")
                .speaker("Speaker")
                .location("Room")
                .startDateTime(LocalDateTime.now().plusDays(1))
                .endDateTime(LocalDateTime.now().plusDays(1).plusHours(1))
                .build());

        ActivityRegistration registration = activityRegistrationRepository.save(ActivityRegistration.builder()
                .activity(activity)
                .ticket(ticket)
                .registeredAt(LocalDateTime.now())
                .build());

        CheckInRecord checkIn = checkInRecordRepository.save(CheckInRecord.builder()
                .ticket(ticket)
                .scannedByUser(user)
                .timestamp(LocalDateTime.now())
                .type(CheckInType.CHECK_IN)
                .success(true)
                .build());

        ticketService.deleteTicketById(ticket.getId());
        entityManager.flush();
        entityManager.clear();

        assertThat(ticketRepository.findById(ticket.getId())).isEmpty();
        assertThat(activityRegistrationRepository.findById(registration.getId())).isEmpty();
        assertThat(checkInRecordRepository.findById(checkIn.getId())).isEmpty();
        assertThat(ticketCategoryRepository.findById(category.getId()).orElseThrow().getSoldQuantity()).isZero();
        assertThat(hasDeletedAt("tickets", ticket.getId())).isTrue();
        assertThat(hasDeletedAt("activity_registrations", registration.getId())).isTrue();

        softDeleteActivity(activity.getId());
        softDeleteCategory(category.getId());
        softDeleteEvent(event.getId());
        softDeleteUser(user.getId());
    }

    private void softDeleteUser(Long id) {
        userRepository.delete(userRepository.findById(id).orElseThrow());
        userRepository.flush();
        entityManager.clear();

        assertThat(userRepository.findById(id)).isEmpty();
        assertThat(hasDeletedAt("users", id)).isTrue();
    }

    private void softDeleteEvent(Long id) {
        eventRepository.delete(eventRepository.findById(id).orElseThrow());
        eventRepository.flush();
        entityManager.clear();

        assertThat(eventRepository.findById(id)).isEmpty();
        assertThat(hasDeletedAt("events", id)).isTrue();
    }

    private void softDeleteCategory(Long id) {
        ticketCategoryRepository.delete(ticketCategoryRepository.findById(id).orElseThrow());
        ticketCategoryRepository.flush();
        entityManager.clear();

        assertThat(ticketCategoryRepository.findById(id)).isEmpty();
        assertThat(hasDeletedAt("ticket_categories", id)).isTrue();
    }

    private void softDeleteActivity(Long id) {
        activityRepository.delete(activityRepository.findById(id).orElseThrow());
        activityRepository.flush();
        entityManager.clear();

        assertThat(activityRepository.findById(id)).isEmpty();
        assertThat(hasDeletedAt("activities", id)).isTrue();
    }

    private Boolean hasDeletedAt(String table, Long id) {
        return jdbcTemplate.queryForObject("SELECT deleted_at IS NOT NULL FROM " + table + " WHERE id = ?", Boolean.class, id);
    }
}
