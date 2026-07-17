package sistema_checkin_debianday.sistema_checkin_debianday.core.utils;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class CpfValidatorTest {
    @Test
    void validatesCpfCheckDigits() {
        assertTrue(CpfValidator.isValid("529.982.247-25"));
        assertFalse(CpfValidator.isValid("111.111.111-11"));
        assertFalse(CpfValidator.isValid("529.982.247-24"));
    }
}
