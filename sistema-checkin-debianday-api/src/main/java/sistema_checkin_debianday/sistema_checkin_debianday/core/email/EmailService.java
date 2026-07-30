package sistema_checkin_debianday.sistema_checkin_debianday.core.email;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@Slf4j
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username:}")
    private String fromEmail;

    @Value("${app.mail.from-name:Debian Day JP}")
    private String fromName;

    @Async
    public void sendPasswordResetEmail(String toEmail, String resetUrl) {
        if (fromEmail == null || fromEmail.isBlank()) {
            log.warn("[EmailService] Credenciais de e-mail (spring.mail.username) não configuradas no .env / application.yaml. Pulando disparo de e-mail.");
            return;
        }

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromName + " <" + fromEmail + ">");
            message.setTo(toEmail);
            message.setSubject("🔒 Redefinição de Senha — Debian Day JP 2026");
            message.setText(
                "Olá!\n\n" +
                "Recebemos uma solicitação para redefinir a sua senha do sistema de check-in do Debian Day João Pessoa 2026.\n\n" +
                "Clique no link abaixo para criar uma nova senha:\n" +
                resetUrl + "\n\n" +
                "⏰ ATENÇÃO: Este link é de USO ÚNICO e EXPIRA EM 15 MINUTOS.\n\n" +
                "Se você não solicitou a redefinição de senha, desconsidere este e-mail.\n\n" +
                "Atenciosamente,\n" +
                "Equipe Debian Day JP"
            );

            mailSender.send(message);
            log.info("[EmailService] E-mail de redefinição de senha enviado com sucesso para: {}", toEmail);
        } catch (Exception e) {
            log.error("[EmailService] Falha ao enviar e-mail de redefinição de senha para {}: {}", toEmail, e.getMessage());
        }
    }
}
