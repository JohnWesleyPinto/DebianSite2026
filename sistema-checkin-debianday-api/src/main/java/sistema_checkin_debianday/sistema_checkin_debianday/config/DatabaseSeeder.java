package sistema_checkin_debianday.sistema_checkin_debianday.config;

import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import sistema_checkin_debianday.sistema_checkin_debianday.activity.Activity;
import sistema_checkin_debianday.sistema_checkin_debianday.activity.ActivityRepository;
import sistema_checkin_debianday.sistema_checkin_debianday.event.Event;
import sistema_checkin_debianday.sistema_checkin_debianday.event.EventRepository;
import sistema_checkin_debianday.sistema_checkin_debianday.event.EventStatus;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.Ticket;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.TicketCategory;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.TicketCategoryRepository;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.TicketRepository;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.TicketStatus;
import sistema_checkin_debianday.sistema_checkin_debianday.user.User;
import sistema_checkin_debianday.sistema_checkin_debianday.user.UserRepository;
import sistema_checkin_debianday.sistema_checkin_debianday.user.UserRole;

import java.math.BigDecimal;
import org.springframework.security.crypto.password.PasswordEncoder;
import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
public class DatabaseSeeder implements CommandLineRunner {

        private final UserRepository userRepository;
        private final EventRepository eventRepository;
        private final TicketCategoryRepository ticketCategoryRepository;
        private final TicketRepository ticketRepository;
        private final ActivityRepository activityRepository;
        private final PasswordEncoder passwordEncoder;

        @Override
        @Transactional
        public void run(String... args) throws Exception {
                if (userRepository.count() > 0) {
                        System.out.println("Banco de dados já populado. Pulando seed.");
                        // Enforce correct details on the main event (ID 1)
                        eventRepository.findById(1L).ifPresent(event -> {
                                event.setTitle("Debian Day João Pessoa 2026");
                                event.setDescription("Celebração oficial dos 32 anos do Projeto Debian em João Pessoa - PB. Junte-se a nós em 14 e 15 de agosto para palestras, workshops e networking com a comunidade de Software Livre.");
                                event.setLocation("UNIESP JP");
                                event.setStartDateTime(LocalDateTime.of(2026, 8, 14, 8, 0, 0));
                                event.setEndDateTime(LocalDateTime.of(2026, 8, 15, 18, 0, 0));
                                eventRepository.save(event);
                                System.out.println("Evento ID 1 atualizado com as informações corretas!");
                        });
                        return;
                }

                System.out.println("Povoando o banco de dados com dados iniciais...");

                User admin = User.builder()
                                .name("Admin DebianDay")
                                .email("admin@debianday.com")
                                .passwordHash(passwordEncoder.encode("password_123"))
                                .role(UserRole.ADMIN)
                                .contato("Contato Admin")
                                .telefone("83999999999")
                                .cpf("00000000000")
                                .cidade("João Pessoa")
                                .build();

                User organizer = User.builder()
                                .name("Organizador João")
                                .email("joao@debianday.com")
                                .passwordHash(passwordEncoder.encode("password_123"))
                                .role(UserRole.ORGANIZER)
                                .contato("Contato Organizador")
                                .telefone("83888888888")
                                .cpf("11111111111")
                                .cidade("Campina Grande")
                                .build();

                User participant = User.builder()
                                .name("Participante Maria")
                                .email("maria@gmail.com")
                                .passwordHash(passwordEncoder.encode("password_123"))
                                .role(UserRole.PARTICIPANT)
                                .contato("Contato Participante")
                                .telefone("83777777777")
                                .cpf("22222222222")
                                .cidade("Patos")
                                .build();

                userRepository.save(admin);
                userRepository.save(organizer);
                userRepository.save(participant);

                Event event = Event.builder()
                                .organizer(organizer)
                                .title("Debian Day João Pessoa 2026")
                                .description("Celebração oficial dos 32 anos do Projeto Debian em João Pessoa - PB. Junte-se a nós em 14 e 15 de agosto para palestras, workshops e networking com a comunidade de Software Livre.")
                                .location("UNIESP JP")
                                .startDateTime(LocalDateTime.of(2026, 8, 14, 8, 0, 0))
                                .endDateTime(LocalDateTime.of(2026, 8, 15, 18, 0, 0))
                                .status(EventStatus.PUBLISHED)
                                .build();

                eventRepository.save(event);

                TicketCategory vipCategory = TicketCategory.builder()
                                .event(event)
                                .name("VIP")
                                .price(new BigDecimal("150.00"))
                                .maxCapacity(100)
                                .soldQuantity(0)
                                .build();

                TicketCategory standardCategory = TicketCategory.builder()
                                .event(event)
                                .name("Padrão")
                                .price(new BigDecimal("50.00"))
                                .maxCapacity(500)
                                .soldQuantity(0)
                                .build();

                ticketCategoryRepository.save(vipCategory);
                ticketCategoryRepository.save(standardCategory);

                Ticket ticket = Ticket.builder()
                                .ticketCategory(vipCategory)
                                .participant(participant)
                                .status(TicketStatus.ISSUED)
                                .qrCodePayload("QR_CODE_DATA_123456")
                                .purchasedAt(LocalDateTime.now())
                                .build();

                ticketRepository.save(ticket);

                Activity keynote = Activity.builder()
                                .event(event)
                                .title("Keynote de Abertura")
                                .description("Palestra principal sobre IA")
                                .speaker("Especialista Dabi")
                                .startDateTime(LocalDateTime.now().plusDays(10).plusHours(9))
                                .endDateTime(LocalDateTime.now().plusDays(10).plusHours(11))
                                .location("Palco Principal")
                                .maxCapacity(600)
                                .build();

                Activity workshop = Activity.builder()
                                .event(event)
                                .title("Workshop de Spring Boot")
                                .description("Aprenda Spring Boot na prática")
                                .speaker("Dev Senior")
                                .startDateTime(LocalDateTime.now().plusDays(10).plusHours(14))
                                .endDateTime(LocalDateTime.now().plusDays(10).plusHours(16))
                                .location("Sala 2")
                                .maxCapacity(50)
                                .build();

                activityRepository.save(keynote);
                activityRepository.save(workshop);

                System.out.println("Dados iniciais inseridos com sucesso!");
        }
}
