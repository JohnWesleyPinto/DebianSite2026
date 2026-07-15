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
                        "TICKET-1",
                        "Ada Lovelace",
                        "12345678901",
                        "Sim",
                        "Entrada Solidária",
                        "ISSUED",
                        "GG",
                        "FOOD")));

        assertThat(pdf).startsWith("%PDF".getBytes());
        try (PDDocument document = PDDocument.load(pdf)) {
            String text = new PDFTextStripper().getText(document).replaceAll("\\s+", " ");
            assertThat(text)
                    .contains("Lista de inscritos do evento")
                    .contains("Debian Day 2026")
                    .contains("Ada Lovelace")
                    .contains("12345678901")
                    .contains("Entrada Solidária");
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
