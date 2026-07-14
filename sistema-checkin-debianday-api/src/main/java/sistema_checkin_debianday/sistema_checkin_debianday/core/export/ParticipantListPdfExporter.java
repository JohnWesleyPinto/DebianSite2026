package sistema_checkin_debianday.sistema_checkin_debianday.core.export;

import java.io.ByteArrayOutputStream;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;

import org.springframework.stereotype.Service;
import org.thymeleaf.context.Context;
import org.thymeleaf.spring6.SpringTemplateEngine;

import com.openhtmltopdf.pdfboxout.PdfRendererBuilder;

@Service
public class ParticipantListPdfExporter {

    private static final Locale PT_BR = Locale.forLanguageTag("pt-BR");
    private static final DateTimeFormatter DATE_TIME_FORMAT = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm", PT_BR);

    private final SpringTemplateEngine templateEngine;

    public ParticipantListPdfExporter(SpringTemplateEngine templateEngine) {
        this.templateEngine = templateEngine;
    }

    public byte[] export(String title, String subtitle, List<ParticipantRow> rows) {
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Context context = new Context(PT_BR);
            context.setVariable("title", title);
            context.setVariable("subtitle", subtitle);
            context.setVariable("generatedAt", LocalDateTime.now().format(DATE_TIME_FORMAT));
            context.setVariable("rows", rows);
            context.setVariable("total", rows.size());

            String html = templateEngine.process("export/participant-list", context);
            new PdfRendererBuilder()
                    .useFastMode()
                    .withHtmlContent(html, null)
                    .toStream(out)
                    .run();
            return out.toByteArray();
        } catch (Exception e) {
            throw new RuntimeException("Erro ao gerar lista de participantes em PDF", e);
        }
    }

    public record ParticipantRow(
            String ticketCode,
            String participantName,
            String cpf,
            String age,
            String email,
            String phone,
            String emergencyContact,
            String city,
            String education,
            String campus,
            String sigaa,
            String ticketCategory,
            String ticketStatus,
            String shirt,
            String donation,
            String registeredAt,
            String checkedInAt
    ) {}

    public static String value(Object value) {
        if (value == null) {
            return "Não informado";
        }
        String text = value.toString();
        return text.isBlank() ? "Não informado" : text;
    }

    public static String yesNo(boolean value) {
        return value ? "Sim" : "Não";
    }

    public static String dateTime(LocalDateTime value) {
        return value != null ? value.format(DATE_TIME_FORMAT) : "Não registrado";
    }
}
