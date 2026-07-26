package sistema_checkin_debianday.sistema_checkin_debianday.user;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import sistema_checkin_debianday.sistema_checkin_debianday.core.utils.CpfValidator;
import sistema_checkin_debianday.sistema_checkin_debianday.checkin.CheckInRecordRepository;
import sistema_checkin_debianday.sistema_checkin_debianday.event.EventRepository;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.TicketRepository;
import sistema_checkin_debianday.sistema_checkin_debianday.ticket.TicketService;
import sistema_checkin_debianday.sistema_checkin_debianday.user.dto.UserRequestDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.user.dto.UserResponseDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.user.mapper.UserMapper;

import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.context.annotation.Lazy;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class UserService implements UserDetailsService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;
    private final TicketRepository ticketRepository;
    private final TicketService ticketService;
    private final CheckInRecordRepository checkInRecordRepository;
    private final EventRepository eventRepository;

    public UserService(UserRepository userRepository, UserMapper userMapper, @Lazy PasswordEncoder passwordEncoder,
            TicketRepository ticketRepository, TicketService ticketService,
            CheckInRecordRepository checkInRecordRepository, EventRepository eventRepository) {
        this.userRepository = userRepository;
        this.userMapper = userMapper;
        this.passwordEncoder = passwordEncoder;
        this.ticketRepository = ticketRepository;
        this.ticketService = ticketService;
        this.checkInRecordRepository = checkInRecordRepository;
        this.eventRepository = eventRepository;
    }

    public List<UserResponseDTO> findAll() {
        return findAll(null);
    }

    public List<UserResponseDTO> findAll(String search) {
        List<User> users = userRepository.findAll();
        if (search != null && !search.isBlank()) {
            String cleanSearch = search.toLowerCase().trim();
            users = users.stream()
                    .filter(u -> u.getName().toLowerCase().contains(cleanSearch)
                            || u.getEmail().toLowerCase().contains(cleanSearch)
                            || (u.getCpf() != null && u.getCpf().contains(cleanSearch)))
                    .collect(Collectors.toList());
        }
        return users.stream()
                .map(userMapper::toDto)
                .collect(Collectors.toList());
    }

    public Optional<UserResponseDTO> findById(Long id) {
        return userRepository.findById(id).map(userMapper::toDto);
    }

    public Optional<UserResponseDTO> findByEmail(String email) {
        return userRepository.findByEmail(email).map(userMapper::toDto);
    }

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        return userRepository.findByEmail(username)
                .orElseThrow(() -> new UsernameNotFoundException("Usuário não encontrado com e-mail: " + username));
    }

    @Transactional
    public UserResponseDTO save(UserRequestDTO dto) {
        User user = userMapper.toEntity(dto);
        if (user.getCpf() != null) {
            if (!CpfValidator.isValid(user.getCpf())) {
                throw new RuntimeException("CPF inválido");
            }
            if (userRepository.findByCpf(user.getCpf()).isPresent()) {
                throw new RuntimeException("CPF já cadastrado");
            }
        }
        if (dto.passwordHash() != null) {
            user.setPasswordHash(passwordEncoder.encode(dto.passwordHash()));
        }
        User savedUser = userRepository.save(user);
        return userMapper.toDto(savedUser);
    }

    @Transactional
    public UserResponseDTO update(Long id, UserRequestDTO dto) {
        return userRepository.findById(id)
                .map(existingUser -> {
                    if (dto.cpf() != null) {
                        String cleanedCpf = dto.cpf().isBlank() ? null : CpfValidator.clean(dto.cpf());
                        if (cleanedCpf != null && !CpfValidator.isValid(cleanedCpf)) {
                            throw new RuntimeException("CPF inválido");
                        }
                        if (cleanedCpf != null && !cleanedCpf.equals(existingUser.getCpf())) {
                            if (userRepository.findByCpf(cleanedCpf).isPresent()) {
                                throw new RuntimeException("CPF já cadastrado");
                            }
                        }
                    }
                    userMapper.updateEntityFromDto(dto, existingUser);
                    if (dto.passwordHash() != null && !dto.passwordHash().isBlank()) {
                        existingUser.setPasswordHash(passwordEncoder.encode(dto.passwordHash()));
                    }
                    User savedUser = userRepository.save(existingUser);
                    return userMapper.toDto(savedUser);
                })
                .orElse(null);
    }

    @Transactional
    public void deleteById(Long id) {
        if (eventRepository.existsByOrganizerIdAndDeletedAtIsNull(id)) {
            throw new RuntimeException("Não é possível excluir usuário organizador de eventos ativos");
        }
        ticketRepository.findByParticipantIdAndDeletedAtIsNull(id)
                .forEach(ticket -> ticketService.deleteTicketById(ticket.getId()));
        ticketRepository.flush();
        checkInRecordRepository.clearScannedByUserId(id);
        userRepository.softDeleteById(id);
    }
}
