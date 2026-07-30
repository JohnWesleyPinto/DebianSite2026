package sistema_checkin_debianday.sistema_checkin_debianday.user;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import sistema_checkin_debianday.sistema_checkin_debianday.core.utils.JwtUtil;
import sistema_checkin_debianday.sistema_checkin_debianday.core.utils.UserContext;
import sistema_checkin_debianday.sistema_checkin_debianday.user.dto.AuthResponseDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.user.dto.ForgotPasswordRequestDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.user.dto.LoginRequestDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.user.dto.LoginResponseDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.user.dto.RegisterRequestDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.user.dto.ResetPasswordRequestDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.user.dto.UserResponseDTO;

import java.time.Duration;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final UserService userService;
    private final UserContext userContext;
    private final JwtUtil jwtUtil;

    @Value("${app.cookie-secure:false}")
    private boolean cookieSecure;

    @PostMapping("/login")
    public ResponseEntity<AuthResponseDTO> login(@Valid @RequestBody LoginRequestDTO request) {
        LoginResponseDTO loginResponse = authService.login(request.email(), request.password());
        return withAuthCookies(ResponseEntity.ok(), loginResponse).body(toAuthResponse(loginResponse));
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequestDTO dto) {
        try {
            authService.register(dto);
            LoginResponseDTO loginResponse = authService.login(dto.email(), dto.password());
            return withAuthCookies(ResponseEntity.status(HttpStatus.CREATED), loginResponse).body(toAuthResponse(loginResponse));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<Map<String, String>> forgotPassword(@Valid @RequestBody ForgotPasswordRequestDTO dto) {
        authService.requestPasswordReset(dto.email());
        return ResponseEntity.ok(Map.of(
            "message", "Se o e-mail estiver cadastrado em nossa base, você receberá um link de recuperação válido por 15 minutos."
        ));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@Valid @RequestBody ResetPasswordRequestDTO dto) {
        try {
            authService.resetPassword(dto.token(), dto.newPassword());
            return ResponseEntity.ok(Map.of("message", "Sua senha foi redefinida com sucesso!"));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/refresh")
    public ResponseEntity<?> refresh(@CookieValue(name = "refresh_token", required = false) String refreshToken) {
        if (refreshToken == null || !jwtUtil.isRefreshTokenValid(refreshToken)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Refresh token inválido ou expirado"));
        }
        String email = jwtUtil.extractEmailFromRefreshToken(refreshToken);
        String newRefreshToken = jwtUtil.generateRefreshToken(email);

        try {
            User user = (User) userService.loadUserByUsername(email);
            String newAccessToken = jwtUtil.generateToken(user.getEmail(), user.getId(), user.getName(), user.getRole().name());
            LoginResponseDTO loginResponse = new LoginResponseDTO(
                    newAccessToken,
                    newRefreshToken,
                    user.getId(),
                    user.getEmail(),
                    user.getName()
            );
            return withAuthCookies(ResponseEntity.ok(), loginResponse).body(toAuthResponse(loginResponse));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout() {
        return ResponseEntity.noContent()
                .header(HttpHeaders.SET_COOKIE, expiredCookie("access_token", "/api").toString())
                .header(HttpHeaders.SET_COOKIE, expiredCookie("refresh_token", "/api/auth").toString())
                .build();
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

    private ResponseEntity.BodyBuilder withAuthCookies(ResponseEntity.BodyBuilder builder, LoginResponseDTO loginResponse) {
        return builder
                .header(HttpHeaders.SET_COOKIE, cookie("access_token", loginResponse.token(), "/api", Duration.ofMinutes(15)).toString())
                .header(HttpHeaders.SET_COOKIE, cookie("refresh_token", loginResponse.refreshToken(), "/api/auth", Duration.ofDays(7)).toString());
    }

    private AuthResponseDTO toAuthResponse(LoginResponseDTO loginResponse) {
        return new AuthResponseDTO(loginResponse.id(), loginResponse.email(), loginResponse.name());
    }

    private ResponseCookie cookie(String name, String value, String path, Duration maxAge) {
        return ResponseCookie.from(name, value)
                .httpOnly(true)
                .secure(cookieSecure)
                .sameSite("Lax")
                .path(path)
                .maxAge(maxAge)
                .build();
    }

    private ResponseCookie expiredCookie(String name, String path) {
        return cookie(name, "", path, Duration.ZERO);
    }
}
