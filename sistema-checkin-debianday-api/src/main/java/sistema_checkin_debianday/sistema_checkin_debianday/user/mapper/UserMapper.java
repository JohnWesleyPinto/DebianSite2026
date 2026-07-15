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
                .idade(dto.idade())
                .escolaridade(dto.escolaridade())
                .college(dto.college())
                .company(dto.company())
                .emergencyPhone(dto.emergencyPhone())
                .professionalStatus(dto.professionalStatus())
                .sigaa(dto.sigaa() != null ? dto.sigaa() : false)
                .lgpdAccepted(dto.lgpdAccepted() != null ? dto.lgpdAccepted() : false)
                .optInNetworking(dto.optInNetworking() != null ? dto.optInNetworking() : false)
                .optInNewsletter(dto.optInNewsletter() != null ? dto.optInNewsletter() : false)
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
                entity.getRole(),
                entity.getCreatedAt(),
                entity.getContato(),
                entity.getTelefone(),
                entity.getCpf(),
                entity.getCidade(),
                entity.getIdade(),
                entity.getEscolaridade(),
                entity.getCollege(),
                entity.getCompany(),
                entity.getEmergencyPhone(),
                entity.getProfessionalStatus(),
                entity.isSigaa(),
                entity.isLgpdAccepted(),
                entity.isOptInNetworking(),
                entity.isOptInNewsletter()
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
        if (dto.idade() != null) {
            entity.setIdade(dto.idade());
        }
        if (dto.escolaridade() != null) {
            entity.setEscolaridade(dto.escolaridade());
        }
        if (dto.college() != null) {
            entity.setCollege(dto.college());
        }
        if (dto.company() != null) {
            entity.setCompany(dto.company());
        }
        if (dto.emergencyPhone() != null) {
            entity.setEmergencyPhone(dto.emergencyPhone());
        }
        if (dto.professionalStatus() != null) {
            entity.setProfessionalStatus(dto.professionalStatus());
        }
        if (dto.sigaa() != null) {
            entity.setSigaa(dto.sigaa());
        }
        if (dto.lgpdAccepted() != null) {
            entity.setLgpdAccepted(dto.lgpdAccepted());
        }
        if (dto.optInNetworking() != null) {
            entity.setOptInNetworking(dto.optInNetworking());
        }
        if (dto.optInNewsletter() != null) {
            entity.setOptInNewsletter(dto.optInNewsletter());
        }
        return entity;
    }
}
