package sistema_checkin_debianday.sistema_checkin_debianday.user;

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

import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@Transactional
public class UserIntegrationTest {

    private MockMvc mockMvc;

    @Autowired
    private WebApplicationContext webApplicationContext;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JwtUtil jwtUtil;

    private User testUser;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.webAppContextSetup(webApplicationContext)
                .apply(springSecurity())
                .build();

        testUser = User.builder()
                .name("Test User Profile")
                .email("testprofile_" + System.currentTimeMillis() + "@example.com")
                .passwordHash("hashedpassword")
                .role(UserRole.PARTICIPANT)
                .cidade("João Pessoa")
                .cpf("12345678909")
                .telefone("83999999999")
                .contato("Contato Teste")
                .build();
        testUser = userRepository.save(testUser);
    }

    @Test
    void getMe_Unauthenticated_ReturnsForbidden() throws Exception {
        mockMvc.perform(get("/api/users/me")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
    }

    @Test
    void getMe_Authenticated_ReturnsUserProfile() throws Exception {
        String token = jwtUtil.generateToken(testUser.getEmail());

        mockMvc.perform(get("/api/users/me")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(testUser.getId()))
                .andExpect(jsonPath("$.name").value("Test User Profile"))
                .andExpect(jsonPath("$.email").value(testUser.getEmail()))
                .andExpect(jsonPath("$.cidade").value("João Pessoa"))
                .andExpect(jsonPath("$.cpf").value("12345678909"))
                .andExpect(jsonPath("$.telefone").value("83999999999"))
                .andExpect(jsonPath("$.contato").value("Contato Teste"));
    }
}
