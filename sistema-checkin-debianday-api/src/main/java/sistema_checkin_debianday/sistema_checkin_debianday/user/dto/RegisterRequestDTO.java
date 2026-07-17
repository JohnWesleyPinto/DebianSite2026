package sistema_checkin_debianday.sistema_checkin_debianday.user.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import sistema_checkin_debianday.sistema_checkin_debianday.user.EducationLevel;

public record RegisterRequestDTO(
        @NotBlank(message = "O nome é obrigatório")
        @Size(max = 100, message = "O nome deve ter no máximo 100 caracteres")
        String name,

        @NotBlank(message = "O e-mail é obrigatório")
        @Email(message = "E-mail inválido")
        @Size(max = 100, message = "O e-mail deve ter no máximo 100 caracteres")
        String email,

        @NotBlank(message = "A senha é obrigatória")
        @Size(min = 6, message = "A senha deve ter pelo menos 6 caracteres")
        String password,

        // Contato de emergência agora é opcional
        @Size(max = 100, message = "O contato deve ter no máximo 100 caracteres")
        String contato,

        @NotBlank(message = "O telefone é obrigatório")
        @Size(max = 20, message = "O telefone deve ter no máximo 20 caracteres")
        String telefone,

        // CPF agora é obrigatório
        @NotBlank(message = "O CPF é obrigatório")
        @Size(max = 14, message = "O CPF deve ter no máximo 14 caracteres")
        String cpf,

        @NotBlank(message = "A cidade é obrigatória")
        @Size(max = 100, message = "A cidade deve ter no máximo 100 caracteres")
        String cidade,

        @jakarta.validation.constraints.NotNull(message = "O termo LGPD deve ser informado")
        Boolean lgpdAccepted,

        @jakarta.validation.constraints.NotNull(message = "A idade é obrigatória")
        Integer idade,

        @NotNull(message = "A escolaridade é obrigatória")
        EducationLevel escolaridade,

        @NotBlank(message = "A instituição de ensino é obrigatória")
        String college,

        @Size(max = 100, message = "A empresa deve ter no máximo 100 caracteres")
        String company,

        String emergencyPhone,
        String professionalStatus,

        Boolean sigaa,
        Boolean optInNetworking,
        Boolean optInNewsletter
) {}
