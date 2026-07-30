package sistema_checkin_debianday.sistema_checkin_debianday.user;

import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.beans.factory.annotation.Value;
import sistema_checkin_debianday.sistema_checkin_debianday.core.email.EmailService;
import sistema_checkin_debianday.sistema_checkin_debianday.core.utils.CpfValidator;
import sistema_checkin_debianday.sistema_checkin_debianday.core.utils.InputSanitizer;
import sistema_checkin_debianday.sistema_checkin_debianday.core.utils.JwtUtil;
import sistema_checkin_debianday.sistema_checkin_debianday.user.dto.LoginResponseDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.user.dto.RegisterRequestDTO;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final EmailService emailService;

    @Value("${app.frontend-url:http://localhost:3000}")
    private String frontendUrl;

    public LoginResponseDTO login(String email, String password) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Credenciais inválidas"));

        if (!passwordEncoder.matches(password, user.getPasswordHash())) {
            throw new RuntimeException("Credenciais inválidas");
        }

        String token = jwtUtil.generateToken(user.getEmail(), user.getId(), user.getName(), user.getRole().name());
        String refreshToken = jwtUtil.generateRefreshToken(user.getEmail());

        return new LoginResponseDTO(
                token,
                refreshToken,
                user.getId(),
                user.getEmail(),
                user.getName());
    }

    @Transactional
    public String register(RegisterRequestDTO dto) {
        if (userRepository.findByEmail(dto.email()).isPresent()) {
            throw new RuntimeException("E-mail já cadastrado");
        }

        if (!CpfValidator.isValid(dto.cpf())) {
            throw new RuntimeException("CPF inválido");
        }

        String cleanedCpf = CpfValidator.clean(dto.cpf());
        if (userRepository.findByCpf(cleanedCpf).isPresent()) {
            throw new RuntimeException("CPF já cadastrado");
        }

        UserRole role = UserRole.PARTICIPANT;

        User user = User.builder()
                .name(InputSanitizer.sanitize(dto.name()))
                .email(InputSanitizer.sanitize(dto.email()))
                .passwordHash(passwordEncoder.encode(dto.password()))
                .role(role)
                .contato(InputSanitizer.sanitize(dto.contato()))
                .telefone(InputSanitizer.sanitize(dto.telefone()))
                .cpf(cleanedCpf)
                .cidade(InputSanitizer.sanitize(dto.cidade()))
                .idade(dto.idade())
                .escolaridade(dto.escolaridade())
                .college(InputSanitizer.sanitize(dto.college()))
                .company(InputSanitizer.sanitize(dto.company()))
                .sigaa(dto.sigaa() != null ? dto.sigaa() : false)
                .lgpdAccepted(dto.lgpdAccepted() != null ? dto.lgpdAccepted() : false)
                .optInNetworking(dto.optInNetworking() != null ? dto.optInNetworking() : false)
                .optInNewsletter(dto.optInNewsletter() != null ? dto.optInNewsletter() : false)
                .selfRegistered(true)
                .build();

        userRepository.save(user);
        return user.getEmail();
    }

    @Transactional
    public void requestPasswordReset(String email) {
        userRepository.findByEmail(email).ifPresent(user -> {
            String token = UUID.randomUUID().toString().replace("-", "");
            LocalDateTime expiresAt = LocalDateTime.now().plusMinutes(15);

            PasswordResetToken resetToken = PasswordResetToken.builder()
                    .email(user.getEmail())
                    .token(token)
                    .expiresAt(expiresAt)
                    .used(false)
                    .build();

            passwordResetTokenRepository.save(resetToken);

            String resetUrl = frontendUrl + "/reset-password?token=" + token;
            emailService.sendPasswordResetEmail(user.getEmail(), resetUrl);
        });
    }

    @Transactional
    public void resetPassword(String token, String newPassword) {
        PasswordResetToken resetToken = passwordResetTokenRepository.findByToken(token)
                .orElseThrow(() -> new RuntimeException("Link de redefinição inválido ou token inexistente."));

        if (resetToken.isUsed()) {
            throw new RuntimeException("Este link de redefinição já foi utilizado.");
        }

        if (resetToken.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("Este link de redefinição expirou (validade de 15 minutos). Solicite um novo link.");
        }

        User user = userRepository.findByEmail(resetToken.getEmail())
                .orElseThrow(() -> new RuntimeException("Usuário associado ao token não foi encontrado."));

        user.setPasswordHash(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        resetToken.setUsed(true);
        passwordResetTokenRepository.save(resetToken);
    }
}
