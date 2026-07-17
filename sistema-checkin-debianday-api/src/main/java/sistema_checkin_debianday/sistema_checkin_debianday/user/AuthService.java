package sistema_checkin_debianday.sistema_checkin_debianday.user;

import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import sistema_checkin_debianday.sistema_checkin_debianday.core.utils.CpfValidator;
import sistema_checkin_debianday.sistema_checkin_debianday.core.utils.InputSanitizer;
import sistema_checkin_debianday.sistema_checkin_debianday.core.utils.JwtUtil;
import sistema_checkin_debianday.sistema_checkin_debianday.user.dto.LoginResponseDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.user.dto.RegisterRequestDTO;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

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
}
