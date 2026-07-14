package sistema_checkin_debianday.sistema_checkin_debianday.ticket;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Base64;
import java.util.Locale;

import org.springframework.stereotype.Service;
import org.thymeleaf.context.Context;
import org.thymeleaf.spring6.SpringTemplateEngine;

import com.openhtmltopdf.pdfboxout.PdfRendererBuilder;

import sistema_checkin_debianday.sistema_checkin_debianday.core.qrcode.QRCodeService;
import sistema_checkin_debianday.sistema_checkin_debianday.event.Event;
import sistema_checkin_debianday.sistema_checkin_debianday.user.User;

@Service
public class PdfGenerator {

    private static final Locale PT_BR = Locale.forLanguageTag("pt-BR");
    private static final DateTimeFormatter DATE_FORMAT = DateTimeFormatter.ofPattern("dd 'de' MMMM 'de' yyyy", PT_BR);
    private static final DateTimeFormatter DATE_TIME_FORMAT = DateTimeFormatter.ofPattern("dd/MM/yyyy 'às' HH:mm",
            PT_BR);

    private final QRCodeService qrCodeService;
    private final SpringTemplateEngine templateEngine;

    public PdfGenerator(QRCodeService qrCodeService, SpringTemplateEngine templateEngine) {
        this.qrCodeService = qrCodeService;
        this.templateEngine = templateEngine;
    }

    public byte[] generateTicketPdf(Ticket ticket) {
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            generateTicketPdfStream(ticket, out);
            return out.toByteArray();
        } catch (IOException e) {
            throw new RuntimeException("Erro ao gerar o PDF do Ticket", e);
        }
    }

    public void generateTicketPdfStream(Ticket ticket, OutputStream out) {
        try {
            String html = templateEngine.process("tickets/ticket", buildContext(ticket));
            new PdfRendererBuilder()
                    .useFastMode()
                    .withHtmlContent(html, null)
                    .toStream(out)
                    .run();
        } catch (Exception e) {
            throw new RuntimeException("Erro ao gerar o PDF do Ticket", e);
        }
    }

    private Context buildContext(Ticket ticket) throws Exception {
        Context context = new Context(PT_BR);
        User participant = ticket.getParticipant();
        Event event = ticket.getTicketCategory() != null ? ticket.getTicketCategory().getEvent() : null;
        String qrContent = ticket.getQrCodePayload() != null ? ticket.getQrCodePayload() : ticket.getTicketCode();
        byte[] qrCodeBytes = qrCodeService.generateQRCode(qrContent != null ? qrContent : "N/A", 320, 320);

        context.setVariable("ticket", ticket);
        context.setVariable("participant", participant);
        context.setVariable("event", event);
        context.setVariable("category", ticket.getTicketCategory());
        context.setVariable("qrCodeDataUri",
                "data:image/png;base64," + Base64.getEncoder().encodeToString(qrCodeBytes));
        context.setVariable("eventDate", formatEventDate(event));
        context.setVariable("purchasedAt", formatDateTime(ticket.getPurchasedAt()));
        context.setVariable("checkedInAt", formatDateTime(ticket.getCheckedInAt()));
        context.setVariable("statusLabel", statusLabel(ticket.getStatus()));
        context.setVariable("donationLabel", donationLabel(ticket.getDonationType()));
        context.setVariable("email", visibleContact(participant, participant != null ? participant.getEmail() : null));
        context.setVariable("phone",
                visibleContact(participant, participant != null ? participant.getTelefone() : null));
        return context;
    }

    private String visibleContact(User participant, String value) {
        if (participant == null || !participant.isLgpdAccepted()) {
            return "Oculto - consentimento LGPD não fornecido";
        }
        return value != null && !value.isBlank() ? value : "Não informado";
    }

    private String formatEventDate(Event event) {
        if (event == null || event.getStartDateTime() == null) {
            return "Data não informada";
        }
        LocalDateTime start = event.getStartDateTime();
        LocalDateTime end = event.getEndDateTime();
        if (end == null || start.toLocalDate().equals(end.toLocalDate())) {
            return start.format(DATE_FORMAT);
        }
        if (start.getMonth().equals(end.getMonth()) && start.getYear() == end.getYear()) {
            return start.getDayOfMonth() + " e " + end.getDayOfMonth() + " de "
                    + start.format(DateTimeFormatter.ofPattern("MMMM 'de' yyyy", PT_BR));
        }
        return start.format(DATE_FORMAT) + " a " + end.format(DATE_FORMAT);
    }

    private String formatDateTime(LocalDateTime value) {
        return value != null ? value.format(DATE_TIME_FORMAT) : "Não registrado";
    }

    private String statusLabel(TicketStatus status) {
        if (status == null) {
            return "Não informado";
        }
        return switch (status) {
            case ISSUED -> "Ativo";
            case USED -> "Credenciado";
            case USED_OUT -> "Saída registrada";
            case CANCELLED -> "Cancelado";
            case REFUNDED -> "Reembolsado";
        };
    }

    private String donationLabel(String donationType) {
        if ("FOOD".equalsIgnoreCase(donationType)) {
            return "2kg de alimento";
        }
        if ("PIX".equalsIgnoreCase(donationType)) {
            return "PIX solidário";
        }
        return "Pendente no credenciamento";
    }
}
