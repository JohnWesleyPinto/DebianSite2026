package sistema_checkin_debianday.sistema_checkin_debianday.user.dto;

import java.time.LocalDateTime;

public record UserResponseDTO(
        Long id,
        String name,
        String email,
        LocalDateTime createdAt,
        String contato,
        String telefone,
        String cpf,
        String cidade,
        Integer idade,
        String escolaridade,
        String campus,
        Boolean sigaa,
        Boolean lgpdAccepted,
        Boolean optInNetworking,
        Boolean optInNewsletter
) {}
