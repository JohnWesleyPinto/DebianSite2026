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

            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 24, new Color(30, 58, 138));
            Font normalFont = FontFactory.getFont(FontFactory.HELVETICA, 12, new Color(17, 24, 39));
            Font codeFont = FontFactory.getFont(FontFactory.COURIER, 10, new Color(75, 85, 99));

            Paragraph title = new Paragraph("INGRESSO", titleFont);
            title.setAlignment(Element.ALIGN_CENTER);
            title.setSpacingAfter(30);
            document.add(title);

            if (ticket.getParticipant() != null) {
                document.add(new Paragraph("Participante: " + ticket.getParticipant().getName(), normalFont));
            }
            if (ticket.getTicketCategory() != null) {
                document.add(new Paragraph("Categoria: " + ticket.getTicketCategory().getName(), normalFont));
            }

            document.add(new Paragraph("Status: " + ticket.getStatus(), normalFont));
            document.add(new Paragraph("Código: " + ticket.getTicketCode(), codeFont));

            String qrContent = ticket.getQrCodePayload() != null ? ticket.getQrCodePayload() : ticket.getTicketCode();
            if (qrContent != null && !qrContent.isEmpty()) {
                byte[] qrCodeBytes = qrCodeService.generateQRCode(qrContent, 200, 200);
                Image qrCodeImage = Image.getInstance(qrCodeBytes);
                qrCodeImage.setAlignment(Element.ALIGN_CENTER);
                qrCodeImage.setSpacingBefore(30);
                document.add(qrCodeImage);
            }

            document.close();
        } catch (DocumentException | IOException | com.google.zxing.WriterException e) {
            throw new RuntimeException("Erro ao gerar o PDF do Ticket", e);
        }
    }
}
