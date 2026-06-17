package sistema_checkin_debianday.sistema_checkin_debianday.user.dto;

public record LoginResponseDTO(
        String token,
        String refreshToken,
        Long id,
        String email,
        String name
) {}
