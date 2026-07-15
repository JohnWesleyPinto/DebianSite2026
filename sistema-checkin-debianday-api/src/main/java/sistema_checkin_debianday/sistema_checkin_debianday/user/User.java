package sistema_checkin_debianday.sistema_checkin_debianday.user;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.SQLRestriction;
import org.hibernate.annotations.UpdateTimestamp;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;

@Entity
@Table(name = "users")
@SQLDelete(sql = "UPDATE users SET deleted_at = CURRENT_TIMESTAMP WHERE id = ?")
@SQLRestriction("deleted_at IS NULL")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User implements UserDetails {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(nullable = false, length = 100, unique = true)
    private String email;

    @Column(name = "password_hash", nullable = false, length = 255)
    private String passwordHash;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private UserRole role;

    @Column(length = 100)
    private String contato;

    @Column(length = 20)
    private String telefone;

    @Column(length = 11, unique = true)
    private String cpf;

    @Column(length = 100)
    private String cidade;

    @Column
    private Integer idade;

    @Enumerated(EnumType.STRING)
    @Column(length = 40)
    private EducationLevel escolaridade;

    @Column(length = 100)
    private String college;

    @Column(length = 100)
    private String company;

    @Column(name = "emergency_phone", length = 20)
    private String emergencyPhone;

    @Column(name = "professional_status", length = 100)
    private String professionalStatus;

    @Column(name = "sigaa", nullable = false, columnDefinition = "boolean default false")
    @Builder.Default
    private boolean sigaa = false;

    @Column(name = "lgpd_accepted", nullable = false, columnDefinition = "boolean default false")
    @Builder.Default
    private boolean lgpdAccepted = false;

    @Column(name = "self_registered", nullable = false, columnDefinition = "boolean default false")
    @Builder.Default
    private boolean selfRegistered = false;

    @Column(name = "opt_in_networking", nullable = false, columnDefinition = "boolean default false")
    @Builder.Default
    private boolean optInNetworking = false;

    @Column(name = "opt_in_newsletter", nullable = false, columnDefinition = "boolean default false")
    @Builder.Default
    private boolean optInNewsletter = false;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Column(name = "deleted_at")
    private LocalDateTime deletedAt;

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + role.name()));
    }

    @Override
    public String getPassword() {
        return this.passwordHash;
    }

    @Override
    public String getUsername() {
        return this.email;
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return true;
    }
}
