package sistema_checkin_debianday.sistema_checkin_debianday.core.utils;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

class InputSanitizerTest {

    @Test
    void testSanitizeXssPayloads() {
        String unsafe = "<script>alert('xss')</script>";
        String safe = "&lt;script&gt;alert(&#x27;xss&#x27;)&lt;&#x2F;script&gt;";
        assertEquals(safe, InputSanitizer.sanitize(unsafe));
    }

    @Test
    void testSanitizeSpecialCharacters() {
        String unsafe = "Hello & Welcome / Goodbye \"Quotes\"";
        String safe = "Hello &amp; Welcome &#x2F; Goodbye &quot;Quotes&quot;";
        assertEquals(safe, InputSanitizer.sanitize(unsafe));
    }

    @Test
    void testSanitizeNullAndEmpty() {
        assertNull(InputSanitizer.sanitize(null));
        assertEquals("", InputSanitizer.sanitize(""));
    }
}
