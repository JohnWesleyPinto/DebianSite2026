package sistema_checkin_debianday.sistema_checkin_debianday.user;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import sistema_checkin_debianday.sistema_checkin_debianday.core.utils.JwtUtil;
import sistema_checkin_debianday.sistema_checkin_debianday.core.utils.UserContext;
import sistema_checkin_debianday.sistema_checkin_debianday.user.dto.LoginRequestDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.user.dto.LoginResponseDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.user.dto.RegisterRequestDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.user.dto.UserResponseDTO;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final UserService userService;
    private final UserContext userContext;
    private final JwtUtil jwtUtil;

    @PostMapping("/login")
    public ResponseEntity<LoginResponseDTO> login(@Valid @RequestBody LoginRequestDTO request) {
        LoginResponseDTO loginResponse = authService.login(request.email(), request.password());
        return ResponseEntity.ok(loginResponse);
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequestDTO dto) {
        try {
            authService.register(dto);
            LoginResponseDTO loginResponse = authService.login(dto.email(), dto.password());
            return ResponseEntity.status(HttpStatus.CREATED).body(loginResponse);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/refresh")
    public ResponseEntity<?> refresh(@RequestBody Map<String, String> body) {
        String refreshToken = body.get("refresh_token");
        if (refreshToken == null || !jwtUtil.isRefreshTokenValid(refreshToken)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Refresh token inválido ou expirado"));
        }
        String email = jwtUtil.extractEmailFromRefreshToken(refreshToken);
        String newRefreshToken = jwtUtil.generateRefreshToken(email);

        try {
            User user = (User) userService.loadUserByUsername(email);
            String newAccessToken = jwtUtil.generateToken(user.getEmail(), user.getId(), user.getName(), user.getRole().name());
            return ResponseEntity.ok(new LoginResponseDTO(
                    newAccessToken,
                    newRefreshToken,
                    user.getId(),
                    user.getEmail(),
                    user.getName()
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
    }

    @GetMapping("/me")
    public ResponseEntity<UserResponseDTO> getMe() {
        String email = userContext.getCurrentUserEmail();
        if (email == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        return userService.findByEmail(email)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}
