package sistema_checkin_debianday.sistema_checkin_debianday.metrics;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import sistema_checkin_debianday.sistema_checkin_debianday.activity.Activity;
import sistema_checkin_debianday.sistema_checkin_debianday.activity.ActivityRegistrationRepository;
import sistema_checkin_debianday.sistema_checkin_debianday.activity.ActivityRepository;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.Ticket;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.TicketCategory;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.TicketCategoryRepository;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.TicketRepository;
import sistema_checkin_debianday.sistema_checkin_debianday.user.User;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class MetricsService {

    private final TicketRepository ticketRepository;
    private final TicketCategoryRepository ticketCategoryRepository;
    private final ActivityRepository activityRepository;
    private final ActivityRegistrationRepository activityRegistrationRepository;

    public MetricsResponse getMetrics(LocalDateTime from, LocalDateTime to) {
        List<Ticket> tickets = ticketRepository.findByDeletedAtIsNull();

        long periodRegistrations = tickets.stream()
                .filter(ticket -> from == null || !ticket.getPurchasedAt().isBefore(from))
                .filter(ticket -> to == null || !ticket.getPurchasedAt().isAfter(to))
                .count();

        List<EventVacancy> eventVacancies = ticketCategoryRepository.findByDeletedAtIsNull().stream()
                .map(category -> new EventVacancy(
                        category.getEvent().getId(),
                        category.getEvent().getTitle(),
                        category.getId(),
                        category.getName(),
                        Math.max(0, category.getMaxCapacity() - category.getSoldQuantity())))
                .toList();

        List<ActivityVacancy> activityVacancies = activityRepository.findByDeletedAtIsNull().stream()
                .map(this::toActivityVacancy)
                .toList();

        List<ShirtInterest> shirtInterests = tickets.stream()
                .filter(Ticket::isWantsShirt)
                .map(this::toShirtInterest)
                .toList();

        return new MetricsResponse(
                tickets.size(),
                periodRegistrations,
                eventVacancies,
                activityVacancies,
                shirtInterests);
    }

    private ActivityVacancy toActivityVacancy(Activity activity) {
        int capacity = activity.getMaxCapacity() != null ? activity.getMaxCapacity() : 0;
        int registered = activityRegistrationRepository
                .findByActivityIdAndDeletedAtIsNullOrderByTicket_Participant_NameAsc(activity.getId())
                .size();
        return new ActivityVacancy(
                activity.getId(),
                activity.getTitle(),
                activity.getEvent().getTitle(),
                capacity,
                registered,
                activity.getMaxCapacity() == null ? null : Math.max(0, capacity - registered));
    }

    private ShirtInterest toShirtInterest(Ticket ticket) {
        User participant = ticket.getParticipant();
        TicketCategory category = ticket.getTicketCategory();
        return new ShirtInterest(
                participant != null ? participant.getName() : null,
                participant != null ? participant.getCpf() : null,
                ticket.getTicketCode(),
                participant != null && participant.isSigaa(),
                ticket.getStatus() != null ? ticket.getStatus().name() : null,
                ticket.getShirtSize(),
                ticket.getDonationType(),
                category != null ? category.getName() : null);
    }

    public record MetricsResponse(
            long totalRegistrations,
            long periodRegistrations,
            List<EventVacancy> eventVacancies,
            List<ActivityVacancy> activityVacancies,
            List<ShirtInterest> shirtInterests
    ) {}

    public record EventVacancy(
            Long eventId,
            String eventTitle,
            Long categoryId,
            String categoryName,
            int remainingVacancies
    ) {}

    public record ActivityVacancy(
            Long activityId,
            String activityTitle,
            String eventTitle,
            int capacity,
            int registered,
            Integer remainingVacancies
    ) {}

    public record ShirtInterest(
            String name,
            String cpf,
            String ticket,
            boolean sigaa,
            String status,
            String shirt,
            String donation,
            String ticketCategory
    ) {}
}
