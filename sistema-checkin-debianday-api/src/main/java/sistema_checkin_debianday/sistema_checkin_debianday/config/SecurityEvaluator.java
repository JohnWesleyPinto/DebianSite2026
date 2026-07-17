package sistema_checkin_debianday.sistema_checkin_debianday.config;

import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import sistema_checkin_debianday.sistema_checkin_debianday.user.User;
import sistema_checkin_debianday.sistema_checkin_debianday.user.UserRole;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.TicketRepository;
import sistema_checkin_debianday.sistema_checkin_debianday.activity.ActivityRegistrationRepository;
import sistema_checkin_debianday.sistema_checkin_debianday.activity.dto.ActivityRegistrationRequestDTO;

@Component("sec")
@RequiredArgsConstructor
public class SecurityEvaluator {

    private final TicketRepository ticketRepository;
    private final ActivityRegistrationRepository activityRegistrationRepository;

    public User getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof User) {
            return (User) auth.getPrincipal();
        }
        return null;
    }

    public boolean isAdmin() {
        User user = getCurrentUser();
        return user != null && user.getRole() == UserRole.ADMIN;
    }

    public boolean isStaff() {
        User user = getCurrentUser();
        if (user == null)
            return false;
        UserRole role = user.getRole();
        return role == UserRole.ADMIN || role == UserRole.ORGANIZER || role == UserRole.SUPPORT
                || role == UserRole.CREDENCIADOR;
    }

    public boolean isSelfRegisteredParticipant() {
        User user = getCurrentUser();
        return user != null && user.getRole() == UserRole.PARTICIPANT && user.isSelfRegistered();
    }

    public boolean canReadUser(Long userId) {
        User user = getCurrentUser();
        if (user == null)
            return false;
        if (isStaff())
            return true;
        return user.getId().equals(userId);
    }

    public boolean canUpdateUser(Long userId) {
        User user = getCurrentUser();
        if (user == null)
            return false;
        if (isStaff())
            return true;
        return user.getId().equals(userId);
    }

    public boolean canAccessTicket(Long ticketId) {
        User user = getCurrentUser();
        if (user == null)
            return false;
        if (isStaff())
            return true;
        return ticketRepository.findByIdAndDeletedAtIsNull(ticketId)
                .map(t -> t.getParticipant() != null && t.getParticipant().getId().equals(user.getId()))
                .orElse(false);
    }

    public boolean canAccessActivityRegistration(Long regId) {
        User user = getCurrentUser();
        if (user == null)
            return false;
        if (isStaff())
            return true;
        return activityRegistrationRepository.findByIdAndDeletedAtIsNull(regId)
                .map(r -> r.getTicket() != null && r.getTicket().getParticipant() != null
                        && r.getTicket().getParticipant().getId().equals(user.getId()))
                .orElse(false);
    }

    public boolean canCreateActivityRegistration(ActivityRegistrationRequestDTO dto) {
        User user = getCurrentUser();
        if (user == null)
            return false;
        if (isStaff())
            return true;
        if (dto == null || dto.ticketId() == null)
            return false;
        return ticketRepository.findByIdAndDeletedAtIsNull(dto.ticketId())
                .map(t -> t.getParticipant() != null && t.getParticipant().getId().equals(user.getId()))
                .orElse(false);
    }
}
