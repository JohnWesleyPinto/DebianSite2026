package sistema_checkin_debianday.sistema_checkin_debianday.user.mapper;

import org.springframework.stereotype.Component;
import sistema_checkin_debianday.sistema_checkin_debianday.user.User;
import sistema_checkin_debianday.sistema_checkin_debianday.user.dto.UserRequestDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.user.dto.UserResponseDTO;

@Component
public class UserMapper {

    public User toEntity(UserRequestDTO dto) {
        if (dto == null) {
            return null;
        }
        String cleanedCpf = null;
        if (dto.cpf() != null && !dto.cpf().isBlank()) {
            cleanedCpf = dto.cpf().replaceAll("\\D", "");
        }
        return User.builder()
                .name(dto.name())
                .email(dto.email())
                .passwordHash(dto.passwordHash())
                .role(dto.role())
                .contato(dto.contato())
                .telefone(dto.telefone())
                .cpf(cleanedCpf)
                .cidade(dto.cidade())
                .build();
    }

    public UserResponseDTO toDto(User entity) {
        if (entity == null) {
            return null;
        }
        return new UserResponseDTO(
                entity.getId(),
                entity.getName(),
                entity.getEmail(),
                entity.getCreatedAt(),
                entity.getContato(),
                entity.getTelefone(),
                entity.getCpf(),
                entity.getCidade()
        );
    }

    public User updateEntityFromDto(UserRequestDTO dto, User entity) {
        if (dto == null || entity == null) {
            return entity;
        }
        if (dto.name() != null) {
            entity.setName(dto.name());
        }
        if (dto.email() != null) {
            entity.setEmail(dto.email());
        }
        if (dto.role() != null) {
            entity.setRole(dto.role());
        }
        if (dto.contato() != null) {
            entity.setContato(dto.contato());
        }
        if (dto.telefone() != null) {
            entity.setTelefone(dto.telefone());
        }
        if (dto.cpf() != null) {
            String cleanedCpf = null;
            if (!dto.cpf().isBlank()) {
                cleanedCpf = dto.cpf().replaceAll("\\D", "");
            }
            entity.setCpf(cleanedCpf);
        }
        if (dto.cidade() != null) {
            entity.setCidade(dto.cidade());
        }
        return entity;
    }
}
