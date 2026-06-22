package sistema_checkin_debianday.sistema_checkin_debianday.ticket;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.io.IOException;

import org.springframework.stereotype.Service;

import com.lowagie.text.Document;
import com.lowagie.text.DocumentException;
import com.lowagie.text.Element;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.Image;
import com.lowagie.text.Paragraph;
import com.lowagie.text.pdf.PdfWriter;

import sistema_checkin_debianday.sistema_checkin_debianday.core.qrcode.QRCodeService;

@Service
public class PdfGenerator {

    private final QRCodeService qrCodeService;

    public PdfGenerator(QRCodeService qrCodeService) {
        this.qrCodeService = qrCodeService;
    }

    public byte[] generateTicketPdf(Ticket ticket) {
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            generateTicketPdfStream(ticket, out);
            return out.toByteArray();
        } catch (IOException e) {
            throw new RuntimeException("Erro ao gerar o PDF do Ticket", e);
        }
    }

    public void generateTicketPdfStream(Ticket ticket, java.io.OutputStream out) {
        try {
            Document document = new Document();
            PdfWriter.getInstance(document, out);
            document.open();

            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 22, new Color(30, 58, 138));
            Font sectionFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 13, new Color(30, 58, 138));
            Font normalFont = FontFactory.getFont(FontFactory.HELVETICA, 11, new Color(17, 24, 39));
            Font boldFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 11, new Color(17, 24, 39));
            Font codeFont = FontFactory.getFont(FontFactory.COURIER, 10, new Color(75, 85, 99));
            Font tagFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12, new Color(220, 38, 38));

            Paragraph title = new Paragraph("INGRESSO OFICIAL DEBIAN DAY 2026", titleFont);
            title.setAlignment(Element.ALIGN_CENTER);
            title.setSpacingAfter(20);
            document.add(title);

            if (ticket.getTicketCategory() != null) {
                document.add(new Paragraph("Categoria: " + ticket.getTicketCategory().getName(), boldFont));
                if (ticket.getTicketCategory().getEvent() != null) {
                    document.add(new Paragraph("Evento: " + ticket.getTicketCategory().getEvent().getTitle(), normalFont));
                    document.add(new Paragraph("Local: " + ticket.getTicketCategory().getEvent().getLocation(), normalFont));
                }
            }
            document.add(new Paragraph("Status: " + ticket.getStatus(), normalFont));
            document.add(new Paragraph("Código do Ingresso: " + ticket.getTicketCode(), codeFont));

            // Render Tags
            String tags = "";
            if (ticket.getParticipant() != null && ticket.getParticipant().isSigaa()) {
                tags += "[CREDENCIADO SIGAA]  ";
            }
            if (ticket.isWantsShirt()) {
                tags += "[CAMISA ADQUIRIDA (Tamanho: " + ticket.getShirtSize() + ")]";
            }
            if (!tags.isEmpty()) {
                Paragraph tagsPara = new Paragraph("\nTags: " + tags, tagFont);
                tagsPara.setSpacingAfter(15);
                document.add(tagsPara);
            } else {
                document.add(new Paragraph("\n"));
            }

            // Render Participant Details
            if (ticket.getParticipant() != null) {
                Paragraph sect = new Paragraph("DADOS DO CADASTRADO", sectionFont);
                sect.setSpacingAfter(8);
                document.add(sect);

                document.add(new Paragraph("Nome Completo: " + ticket.getParticipant().getName(), normalFont));
                
                if (ticket.getParticipant().isLgpdAccepted()) {
                    document.add(new Paragraph("E-mail: " + ticket.getParticipant().getEmail(), normalFont));
                    document.add(new Paragraph("Telefone: " + (ticket.getParticipant().getTelefone() != null ? ticket.getParticipant().getTelefone() : "Não informado"), normalFont));
                } else {
                    document.add(new Paragraph("E-mail: (Oculto - Consentimento LGPD não fornecido)", normalFont));
                    document.add(new Paragraph("Telefone: (Oculto - Consentimento LGPD não fornecido)", normalFont));
                }

                document.add(new Paragraph("CPF: " + (ticket.getParticipant().getCpf() != null ? ticket.getParticipant().getCpf() : "Não informado"), normalFont));
                document.add(new Paragraph("Contato de Emergência: " + (ticket.getParticipant().getContato() != null ? ticket.getParticipant().getContato() : "Não informado"), normalFont));
                document.add(new Paragraph("Cidade: " + (ticket.getParticipant().getCidade() != null ? ticket.getParticipant().getCidade() : "Não informado"), normalFont));
                document.add(new Paragraph("Idade: " + (ticket.getParticipant().getIdade() != null ? ticket.getParticipant().getIdade() + " anos" : "Não informado"), normalFont));
                document.add(new Paragraph("Escolaridade: " + (ticket.getParticipant().getEscolaridade() != null ? ticket.getParticipant().getEscolaridade() : "Não informado"), normalFont));
                document.add(new Paragraph("Campus: " + (ticket.getParticipant().getCampus() != null ? ticket.getParticipant().getCampus() : "Não informado"), normalFont));
            }

            String qrContent = ticket.getQrCodePayload() != null ? ticket.getQrCodePayload() : ticket.getTicketCode();
            if (qrContent != null && !qrContent.isEmpty()) {
                byte[] qrCodeBytes = qrCodeService.generateQRCode(qrContent, 180, 180);
                Image qrCodeImage = Image.getInstance(qrCodeBytes);
                qrCodeImage.setAlignment(Element.ALIGN_CENTER);
                qrCodeImage.setSpacingBefore(20);
                document.add(qrCodeImage);
            }

            document.close();
        } catch (DocumentException | IOException | com.google.zxing.WriterException e) {
            throw new RuntimeException("Erro ao gerar o PDF do Ticket", e);
        }
    }
}
