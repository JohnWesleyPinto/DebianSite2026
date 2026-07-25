package sistema_checkin_debianday.sistema_checkin_debianday.activity;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;

class ActivityTest {

    @Test
    void blockedActivityRejectsRegistration() {
        assertDoesNotThrow(Activity.builder().status(ActivityStatus.OPEN).build()::ensureRegistrationOpen);
        assertThrows(IllegalStateException.class,
                Activity.builder().status(ActivityStatus.BLOCKED).build()::ensureRegistrationOpen);
    }
}
