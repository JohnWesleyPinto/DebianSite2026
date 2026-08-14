package sistema_checkin_debianday.sistema_checkin_debianday.activity;

import org.junit.jupiter.api.Test;
import sistema_checkin_debianday.sistema_checkin_debianday.user.User;
import sistema_checkin_debianday.sistema_checkin_debianday.user.UserRole;
import sistema_checkin_debianday.sistema_checkin_debianday.checkin.CheckInRecordService;

import java.util.List;

import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class ActivityControllerTest {

    @Test
    void apiIncludesBlockedActivitiesOnlyForStaff() {
        ActivityService service = mock(ActivityService.class);
        when(service.findAllActivities(null, false)).thenReturn(List.of());
        when(service.findAllActivities(null, true)).thenReturn(List.of());
        ActivityController controller = new ActivityController(service, mock(CheckInRecordService.class));

        controller.getAllActivities(null, User.builder().role(UserRole.PARTICIPANT).build());
        controller.getAllActivities(null, User.builder().role(UserRole.ADMIN).build());

        verify(service).findAllActivities(null, false);
        verify(service).findAllActivities(null, true);
    }
}
