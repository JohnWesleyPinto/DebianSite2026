package db.migration;

import org.junit.jupiter.api.Test;
import sistema_checkin_debianday.sistema_checkin_debianday.checkin.CheckInType;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class V3__SeedDevTestDataTest {
    @Test
    void runsOnlyInDevMode() {
        assertTrue(V3__SeedDevTestData.isDevMode("dev", null));
        assertTrue(V3__SeedDevTestData.isDevMode(null, "local,dev"));
        assertTrue(V3__SeedDevTestData.isDevMode(null, null, "jdbc:postgresql://localhost:5433/checkindb"));

        assertFalse(V3__SeedDevTestData.isDevMode(null, null));
        assertFalse(V3__SeedDevTestData.isDevMode("prod", "prod"));
        assertFalse(V3__SeedDevTestData.isDevMode("development", null));
        assertFalse(V3__SeedDevTestData.isDevMode(null, null, "jdbc:postgresql://postgres:5432/checkindb"));
    }

    @Test
    void usesPersistedCheckInTypeNames() {
        assertEquals(CheckInType.CHECK_IN.name(), V3__SeedDevTestData.CHECK_IN_TYPE);
        assertEquals(CheckInType.CHECK_OUT.name(), V3__SeedDevTestData.CHECK_OUT_TYPE);
    }
}
