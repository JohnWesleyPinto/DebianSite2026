package sistema_checkin_debianday.sistema_checkin_debianday.user.dto;

import java.time.LocalDateTime;
import sistema_checkin_debianday.sistema_checkin_debianday.user.EducationLevel;
import sistema_checkin_debianday.sistema_checkin_debianday.user.UserRole;

public record UserResponseDTO(
        Long id,
        String name,
        String email,
        UserRole role,
        LocalDateTime createdAt,
        String contato,
        String telefone,
        String cpf,
        String cidade,
        Integer idade,
        EducationLevel escolaridade,
        String college,
        String company,
        String emergencyPhone,
        String professionalStatus,
        Boolean sigaa,
        Boolean lgpdAccepted,
        Boolean optInNetworking,
        Boolean optInNewsletter
) {}
