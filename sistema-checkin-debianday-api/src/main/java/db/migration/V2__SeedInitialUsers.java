package db.migration;

import org.flywaydb.core.api.migration.BaseJavaMigration;
import org.flywaydb.core.api.migration.Context;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.Statement;
import java.sql.Timestamp;
import java.time.LocalDateTime;

public class V2__SeedInitialUsers extends BaseJavaMigration {
    @Override
    public void migrate(Context context) throws Exception {
        try (Statement statement = context.getConnection().createStatement()) {
            statement.execute("""
                    CREATE TABLE IF NOT EXISTS users (
                        id BIGSERIAL PRIMARY KEY,
                        name VARCHAR(100) NOT NULL,
                        email VARCHAR(100) NOT NULL UNIQUE,
                        password_hash VARCHAR(255) NOT NULL,
                        role VARCHAR(20) NOT NULL,
                        contato VARCHAR(100),
                        telefone VARCHAR(20),
                        cpf VARCHAR(11) UNIQUE,
                        cidade VARCHAR(100),
                        idade INTEGER,
                        escolaridade VARCHAR(100),
                        campus VARCHAR(100),
                        sigaa BOOLEAN NOT NULL DEFAULT false,
                        lgpd_accepted BOOLEAN NOT NULL DEFAULT false,
                        self_registered BOOLEAN NOT NULL DEFAULT false,
                        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
                    )
                    """);
        }

        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

        String adminEmail = getEnv("INITIAL_ADMIN_EMAIL", "admin@debiandayjp.org");
        String adminPassword = getEnv("INITIAL_ADMIN_PASSWORD", "password_123");

        String orgEmail = getEnv("INITIAL_ORGANIZER_EMAIL", "joao@debiandayjp.org");
        String orgPassword = getEnv("INITIAL_ORGANIZER_PASSWORD", "password_123");

        String partEmail = getEnv("INITIAL_PARTICIPANT_EMAIL", "maria@debiandayjp.org");
        String partPassword = getEnv("INITIAL_PARTICIPANT_PASSWORD", "password_123");

        boolean adminExists = false;
        try (PreparedStatement select = context.getConnection()
                .prepareStatement("SELECT 1 FROM users WHERE email = ?")) {
            select.setString(1, adminEmail);
            try (ResultSet rs = select.executeQuery()) {
                if (rs.next()) {
                    adminExists = true;
                }
            }
        }

        if (!adminExists) {
            Timestamp now = Timestamp.valueOf(LocalDateTime.now());

            String insertUserSql = "INSERT INTO users (name, email, password_hash, role, contato, telefone, cpf, cidade, self_registered, created_at, sigaa, lgpd_accepted) "
                    +
                    "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

            // Insert admin
            try (PreparedStatement insert = context.getConnection().prepareStatement(insertUserSql)) {
                insert.setString(1, "Admin DebianDay");
                insert.setString(2, adminEmail);
                insert.setString(3, encoder.encode(adminPassword));
                insert.setString(4, "ADMIN");
                insert.setString(5, "Contato Admin");
                insert.setString(6, "83999999999");
                insert.setString(7, "00000000000");
                insert.setString(8, "João Pessoa");
                insert.setBoolean(9, false);
                insert.setTimestamp(10, now);
                insert.setBoolean(11, false);
                insert.setBoolean(12, false);
                insert.executeUpdate();
            }

            // Insert organizer
            try (PreparedStatement insert = context.getConnection().prepareStatement(insertUserSql)) {
                insert.setString(1, "Organizador João");
                insert.setString(2, orgEmail);
                insert.setString(3, encoder.encode(orgPassword));
                insert.setString(4, "ORGANIZER");
                insert.setString(5, "Contato Organizador");
                insert.setString(6, "83888888888");
                insert.setString(7, "11111111111");
                insert.setString(8, "Campina Grande");
                insert.setBoolean(9, false);
                insert.setTimestamp(10, now);
                insert.setBoolean(11, false);
                insert.setBoolean(12, false);
                insert.executeUpdate();
            }

            // Insert participant
            try (PreparedStatement insert = context.getConnection().prepareStatement(insertUserSql)) {
                insert.setString(1, "Participante Maria");
                insert.setString(2, partEmail);
                insert.setString(3, encoder.encode(partPassword));
                insert.setString(4, "PARTICIPANT");
                insert.setString(5, "Contato Participante");
                insert.setString(6, "83777777777");
                insert.setString(7, "22222222222");
                insert.setString(8, "Patos");
                insert.setBoolean(9, false);
                insert.setTimestamp(10, now);
                insert.setBoolean(11, false);
                insert.setBoolean(12, false);
                insert.executeUpdate();
            }
        }
    }

    private String getEnv(String name, String defaultValue) {
        String value = System.getenv(name);
        return (value != null && !value.isBlank()) ? value : defaultValue;
    }
}
