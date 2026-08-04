package sistema_checkin_debianday.sistema_checkin_debianday.ticket;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;

import org.junit.jupiter.api.Test;

import sistema_checkin_debianday.sistema_checkin_debianday.activity.ActivityRegistrationRepository;
import sistema_checkin_debianday.sistema_checkin_debianday.checkin.CheckInRecordRepository;
import sistema_checkin_debianday.sistema_checkin_debianday.core.export.ParticipantListPdfExporter;
import sistema_checkin_debianday.sistema_checkin_debianday.core.qrcode.QRCodeService;
import sistema_checkin_debianday.sistema_checkin_debianday.event.EventRepository;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.mapper.TicketCategoryMapper;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.mapper.TicketMapper;
import sistema_checkin_debianday.sistema_checkin_debianday.user.UserRepository;

class TicketServiceTest {

    @Test
    void rejectsShirtColorsLongerThanDatabaseColumn() {
        TicketService service = new TicketService(mock(TicketRepository.class), mock(TicketCategoryRepository.class),
                mock(EventRepository.class), mock(TicketMapper.class), mock(TicketCategoryMapper.class),
                mock(PdfGenerator.class), mock(ParticipantListPdfExporter.class), mock(QRCodeService.class),
                mock(UserRepository.class), mock(ActivityRegistrationRepository.class), mock(CheckInRecordRepository.class));

        assertThatThrownBy(() -> service.orderShirt(1L, "XG", "A".repeat(101)))
                .hasMessage("Dados da camisa inválidos");
    }
}
