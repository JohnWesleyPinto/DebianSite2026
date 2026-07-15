package sistema_checkin_debianday.sistema_checkin_debianday.user.dto;

import sistema_checkin_debianday.sistema_checkin_debianday.user.UserRole;

public record UserRequestDTO(
        String name,
        String email,
        String passwordHash,
        UserRole role,
        String contato,
        String telefone,
        String cpf,
        String cidade,
        Integer idade,
        String escolaridade,
        String college,
        String company,
        String emergencyPhone,
        String professionalStatus,
        Boolean sigaa,
        Boolean lgpdAccepted,
        Boolean optInNetworking,
        Boolean optInNewsletter
) {}
