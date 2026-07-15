package sistema_checkin_debianday.sistema_checkin_debianday.core.export;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;

import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.junit.jupiter.api.Test;
import org.thymeleaf.spring6.SpringTemplateEngine;
import org.thymeleaf.templateresolver.ClassLoaderTemplateResolver;

class ParticipantListPdfExporterTest {

    @Test
    void exportsParticipantRowsAsPdf() throws Exception {
        ParticipantListPdfExporter exporter = new ParticipantListPdfExporter(templateEngine());

        byte[] pdf = exporter.export(
                "Lista de inscritos do evento",
                "Debian Day 2026",
                List.of(new ParticipantListPdfExporter.ParticipantRow(
                        "Ada Lovelace",
                        "12345678900",
                        "ticket-123",
                        "Sim",
                        "ISSUED",
                        "M",
                        "PIX",
                        "Geral")));

        assertThat(pdf).startsWith("%PDF".getBytes());
        try (PDDocument document = PDDocument.load(pdf)) {
            String text = new PDFTextStripper().getText(document).replaceAll("\\s+", " ");
            assertThat(text)
                    .contains("Lista de inscritos do evento")
                    .contains("Debian Day 2026")
                    .contains("Ada Lovelace")
                    .contains("PRESENTE")
                    .contains("CPF")
                    .contains("TICKET")
                    .contains("SIGAA")
                    .contains("STATUS")
                    .contains("CAMISA")
                    .contains("DOAÇÃO")
                    .contains("CATEGORIA")
                    .contains("12345678900")
                    .contains("ticket-123")
                    .contains("PIX")
                    .contains("Geral");
        }
    }

    private SpringTemplateEngine templateEngine() {
        ClassLoaderTemplateResolver resolver = new ClassLoaderTemplateResolver();
        resolver.setPrefix("templates/");
        resolver.setSuffix(".html");
        resolver.setCharacterEncoding("UTF-8");
        resolver.setTemplateMode("HTML");

        SpringTemplateEngine templateEngine = new SpringTemplateEngine();
        templateEngine.setTemplateResolver(resolver);
        return templateEngine;
    }
}
