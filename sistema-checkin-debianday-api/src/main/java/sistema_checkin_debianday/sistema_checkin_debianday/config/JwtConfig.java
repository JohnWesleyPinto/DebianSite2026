package sistema_checkin_debianday.sistema_checkin_debianday.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration
@ConfigurationProperties(prefix = "jwt")
@Getter
@Setter
public class JwtConfig {
    private String secret;
    private String refreshSecret;
    private String resetSecret;
    private String inviteSecret;
}
