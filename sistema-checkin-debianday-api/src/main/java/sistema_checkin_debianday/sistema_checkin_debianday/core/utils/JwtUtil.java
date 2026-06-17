package sistema_checkin_debianday.sistema_checkin_debianday.core.utils;

import java.util.Base64;
import java.util.UUID;

import javax.crypto.SecretKey;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

import sistema_checkin_debianday.sistema_checkin_debianday.config.JwtConfig;
import org.springframework.stereotype.Component;

import java.util.Date;

@Component
public class JwtUtil {

    private final SecretKey secretKey;
    private final SecretKey refreshSecretKey;
    private final SecretKey resetSecretKey;
    private final SecretKey inviteSecretKey;

    public JwtUtil(JwtConfig jwtConfig) {
        this.secretKey = buildKey(jwtConfig.getSecret(), "jwt.secret");
        this.refreshSecretKey = buildKey(jwtConfig.getRefreshSecret(), "jwt.refresh-secret");
        this.resetSecretKey = buildKey(jwtConfig.getResetSecret(), "jwt.reset-secret");
        this.inviteSecretKey = buildKey(jwtConfig.getInviteSecret(), "jwt.invite-secret");
    }

    private static SecretKey buildKey(String secret, String propertyName) {
        if (secret == null || secret.isBlank()) {
            throw new RuntimeException(
                    "Missing JWT secret. Please configure the application property '" + propertyName + "'.");
        }
        try {
            return Keys.hmacShaKeyFor(Base64.getUrlDecoder().decode(secret));
        } catch (IllegalArgumentException e) {
            try {
                return Keys.hmacShaKeyFor(Base64.getDecoder().decode(secret));
            } catch (Exception ex) {
                throw new RuntimeException(
                        "Invalid JWT secret key format for property '" + propertyName + "'.", e);
            }
        }
    }

    public String generateToken(String email) {
        return generateToken(email, null, null, null);
    }

    public String generateToken(String email, Long id, String name, String role) {
        var builder = Jwts.builder()
                .subject(email)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + 1000L * 60 * 15));
        if (id != null) {
            builder.claim("id", id);
        }
        if (name != null) {
            builder.claim("name", name);
        }
        if (role != null) {
            builder.claim("role", role);
        }
        return builder.signWith(secretKey).compact();
    }

    public String generateRefreshToken(String email) {
        return Jwts.builder()
                .subject(email)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + 1000L * 60 * 60 * 24 * 7))
                .signWith(refreshSecretKey)
                .compact();
    }

    public boolean isRefreshTokenValid(String token) {
        try {
            Jwts.parser()
                    .verifyWith(refreshSecretKey)
                    .build()
                    .parseSignedClaims(token);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    public String extractEmailFromRefreshToken(String token) {
        return Jwts.parser()
                .verifyWith(refreshSecretKey)
                .build()
                .parseSignedClaims(token)
                .getPayload()
                .getSubject();
    }

    public boolean isTokenValid(String token) {
        try {
            Jwts.parser()
                    .verifyWith(secretKey)
                    .build()
                    .parseSignedClaims(token);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    public String extractEmail(String token) {
        return Jwts.parser()
                .verifyWith(secretKey)
                .build()
                .parseSignedClaims(token)
                .getPayload()
                .getSubject();
    }

    public String extractRole(String token) {
        return Jwts.parser()
                .verifyWith(secretKey)
                .build()
                .parseSignedClaims(token)
                .getPayload()
                .get("role", String.class);
    }

    public String generateResetToken(String email) {
        return Jwts.builder()
                .subject(email)
                .id(UUID.randomUUID().toString())
                .claim("type", "password_reset")
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + 1000L * 60 * 60))
                .signWith(resetSecretKey)
                .compact();
    }

    public Claims parseResetToken(String token) {
        return Jwts.parser()
                .verifyWith(resetSecretKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    public String generateInviteToken(String email, UUID communityId) {
        return Jwts.builder()
                .subject(email)
                .id(UUID.randomUUID().toString())
                .claim("type", "community_invite")
                .claim("communityId", communityId.toString())
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + 1000L * 60 * 60 * 24 * 7))
                .signWith(inviteSecretKey)
                .compact();
    }

    public Claims parseInviteToken(String token) {
        return Jwts.parser()
                .verifyWith(inviteSecretKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}
