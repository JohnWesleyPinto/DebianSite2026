package sistema_checkin_debianday.sistema_checkin_debianday.ticket;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDateTime;

import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.junit.jupiter.api.Test;
import org.thymeleaf.spring6.SpringTemplateEngine;
import org.thymeleaf.templateresolver.ClassLoaderTemplateResolver;

import sistema_checkin_debianday.sistema_checkin_debianday.core.qrcode.QRCodeService;
import sistema_checkin_debianday.sistema_checkin_debianday.event.Event;
import sistema_checkin_debianday.sistema_checkin_debianday.event.EventStatus;
import sistema_checkin_debianday.sistema_checkin_debianday.user.EducationLevel;
import sistema_checkin_debianday.sistema_checkin_debianday.user.User;
import sistema_checkin_debianday.sistema_checkin_debianday.user.UserRole;

class PdfGeneratorTest {

    @Test
    void ticketPdfIncludesCredentialingInstructionsAndParticipantDetails() throws Exception {
        PdfGenerator generator = new PdfGenerator(new QRCodeService(), templateEngine());
        Ticket ticket = sampleTicket();

        byte[] pdf = generator.generateTicketPdf(ticket);

        assertThat(pdf).startsWith("%PDF".getBytes());

        try (PDDocument document = PDDocument.load(pdf)) {
            String text = new PDFTextStripper().getText(document)
                    .replace('\u00A0', ' ')
                    .replaceAll("\\s+", " ");

            assertThat(text)
                    .contains("INGRESSO OFICIAL")
                    .contains("Debian Day João Pessoa 2026")
                    .contains("Apresente este QR Code no credenciamento")
                    .contains("Doação solidária obrigatória")
                    .contains("CREDENCIADO SIGAA")
                    .contains("CAMISA GG")
                    .contains("Ada Lovelace")
                    .contains("ada@example.com")
                    .contains("TICKET-123");
        }
    }

    private Ticket sampleTicket() {
        User participant = User.builder()
                .id(42L)
                .name("Ada Lovelace")
                .email("ada@example.com")
                .passwordHash("hash")
                .role(UserRole.PARTICIPANT)
                .contato("Charles Babbage")
                .telefone("(83) 99999-0000")
                .cpf("12345678901")
                .cidade("João Pessoa")
                .idade(28)
                .escolaridade(EducationLevel.SUPERIOR_COMPLETO)
                .college("UFPB")
                .sigaa(true)
                .lgpdAccepted(true)
                .build();

        Event event = Event.builder()
                .id(10L)
                .title("Debian Day João Pessoa 2026")
                .description("Evento da comunidade Debian")
                .location("Centro de Informática - UFPB")
                .startDateTime(LocalDateTime.of(2026, 8, 14, 9, 0))
                .endDateTime(LocalDateTime.of(2026, 8, 15, 18, 0))
                .status(EventStatus.PUBLISHED)
                .build();

        TicketCategory category = TicketCategory.builder()
                .id(7L)
                .event(event)
                .name("Entrada Solidária")
                .build();

        return Ticket.builder()
                .id(99L)
                .ticketCode("TICKET-123")
                .ticketCategory(category)
                .participant(participant)
                .status(TicketStatus.ISSUED)
                .qrCodePayload("https://example.com/confirmar/TICKET-123")
                .purchasedAt(LocalDateTime.of(2026, 7, 1, 12, 30))
                .wantsShirt(true)
                .shirtSize("GG")
                .build();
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
